import { getClient, resolveOptions, setClient } from "../core";
import { recordClicks, recordConsole, recordNavigations } from "./libs/breadcrumbs";
import { BrowserClient } from "./libs/client";
import { instrumentErrors, raiseStackTraceLimit } from "./libs/errors";
import { HistoryObserver } from "./libs/history";
import { readSampleRate, startReplay } from "./libs/replay";
import { resolveSession, touchSession } from "./libs/session";
import {
  instrumentFetch,
  instrumentXhr,
  startPageload,
  trackNavigations,
  trackWebVitals,
} from "./libs/tracing";
import type { BrowserInitOptions } from "./types";

/**
 * Starts OpenPerf in the browser: errors, page loads, navigations, web vitals, `fetch` and
 * `XMLHttpRequest` spans, breadcrumbs and, when a replay sample rate is set, session replays. Call
 * it once, as early as possible. Does nothing without a DSN.
 *
 * @throws {TypeError} When the DSN is invalid.
 * @throws {RangeError} When a sample rate is outside `0`–`1`.
 */
export const init = (options: BrowserInitOptions = {}): void => {
  if (getClient()) {
    return;
  }

  const resolved = resolveOptions({ env: {}, options });

  if (!resolved) {
    return;
  }

  const onErrorSampleRate = readSampleRate({
    name: "replaysOnErrorSampleRate",
    value: options.replaysOnErrorSampleRate,
  });
  const sessionSampleRate = readSampleRate({
    name: "replaysSessionSampleRate",
    value: options.replaysSessionSampleRate,
  });
  const session =
    onErrorSampleRate > 0 || sessionSampleRate > 0
      ? resolveSession({ nowMs: Date.now(), onErrorSampleRate, sessionSampleRate })
      : null;
  const recorded = session && session.mode !== "off" ? session : null;
  const client = new BrowserClient({
    fetch: globalThis.fetch.bind(globalThis),
    errorCapture: options,
    options: resolved,
    sessionId: recorded?.id,
  });
  const history = new HistoryObserver();
  setClient(client);

  raiseStackTraceLimit();
  instrumentErrors(client);
  trackWebVitals({ client, pageload: startPageload(client) });
  trackNavigations({ client, history });
  instrumentFetch({ client, tracePropagationTargets: options.tracePropagationTargets });
  instrumentXhr({ client, tracePropagationTargets: options.tracePropagationTargets });
  recordClicks(client);
  recordConsole(client);
  recordNavigations({ client, history });

  if (recorded) {
    startReplay({ client, options: options.replay ?? {}, session: recorded });
  }

  const leavePage = () => {
    client.flushOnPageHide();
    touchSession(Date.now());
  };

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      leavePage();
    }
  });
  addEventListener("pagehide", leavePage);
};
