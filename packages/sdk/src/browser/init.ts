import { getClient, resolveOptions, setClient } from "../core";
import { recordClicks, recordConsole, recordNavigations } from "./libs/breadcrumbs";
import { BrowserClient } from "./libs/client";
import { instrumentErrors, raiseStackTraceLimit } from "./libs/errors";
import { HistoryObserver } from "./libs/history";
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
 * `XMLHttpRequest` spans, and breadcrumbs. Call it once, as early as possible. Does nothing
 * without a DSN.
 *
 * @throws {TypeError} When the DSN is invalid.
 * @throws {RangeError} When `tracesSampleRate` is outside `0`–`1`.
 */
export const init = (options: BrowserInitOptions = {}): void => {
  if (getClient()) {
    return;
  }

  const resolved = resolveOptions({ env: {}, options });

  if (!resolved) {
    return;
  }

  const client = new BrowserClient({
    fetch: globalThis.fetch.bind(globalThis),
    errorCapture: options,
    options: resolved,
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

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      client.flushOnPageHide();
    }
  });
  addEventListener("pagehide", () => client.flushOnPageHide());
};
