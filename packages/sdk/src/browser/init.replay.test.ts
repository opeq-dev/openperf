import { afterEach, beforeAll, describe, expect, it, mock, setSystemTime, vi } from "bun:test";

import { captureException, getClient } from "../core";
import * as errorsModule from "./libs/errors";
import * as replayModule from "./libs/replay";
import * as sessionModule from "./libs/session";
import { registerDom } from "./libs/testing";
import * as tracingModule from "./libs/tracing";

registerDom();

const appFetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null));
const startReplay = vi.fn<typeof replayModule.startReplay>();
const touchSession = vi.fn<typeof sessionModule.touchSession>();

await mock.module("./libs/breadcrumbs", () => ({
  recordClicks: vi.fn<() => void>(),
  recordConsole: vi.fn<() => void>(),
  recordNavigations: vi.fn<() => void>(),
}));
await mock.module("./libs/errors", () => ({
  ...errorsModule,
  instrumentErrors: vi.fn<() => void>(),
}));
await mock.module("./libs/history", () => ({ HistoryObserver: class {} }));
await mock.module("./libs/replay", () => ({ ...replayModule, startReplay }));
await mock.module("./libs/session", () => ({ ...sessionModule, touchSession }));
await mock.module("./libs/tracing", () => ({
  ...tracingModule,
  instrumentFetch: vi.fn<typeof tracingModule.instrumentFetch>(),
  instrumentXhr: vi.fn<typeof tracingModule.instrumentXhr>(),
  startPageload: vi.fn<typeof tracingModule.startPageload>(),
  trackNavigations: vi.fn<typeof tracingModule.trackNavigations>(),
  trackWebVitals: vi.fn<typeof tracingModule.trackWebVitals>(),
}));

const { init } = await import("./init");

describe("init with session replay", () => {
  beforeAll(() => {
    init({ dsn: "https://opf_test@ingest.test/ingest", replaysSessionSampleRate: 1 });
  });

  afterEach(() => {
    appFetch.mockClear();
    touchSession.mockClear();
    setSystemTime();
    Reflect.deleteProperty(document, "visibilityState");
  });

  it("should record the sampled session", () => {
    expect(startReplay).toHaveBeenCalledWith({
      client: getClient(),
      options: {},
      session: expect.objectContaining({ mode: "session" }),
    });
  });

  it.each([
    {
      when: "the tab hides",
      hide: () => {
        Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" });
        document.dispatchEvent(new Event("visibilitychange"));
      },
    },
    { when: "the visitor leaves the page", hide: () => dispatchEvent(new Event("pagehide")) },
  ])(
    "should send the captured errors at once and keep the session alive when $when",
    ({ hide, when }) => {
      setSystemTime(Date.UTC(2026, 0, 1));
      captureException(new Error(`checkout failed when ${when}`));

      hide();

      expect(appFetch).toHaveBeenCalledWith(
        "https://ingest.test/ingest/v1/logs",
        expect.objectContaining({ method: "POST" }),
      );
      expect(touchSession).toHaveBeenCalledWith(Date.UTC(2026, 0, 1));
    },
  );
});
