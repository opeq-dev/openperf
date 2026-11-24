import { describe, expect, it, mock, vi } from "bun:test";

import { getClient } from "../core";
import * as errorsModule from "./libs/errors";
import { registerDom } from "./libs/testing";
import * as tracingModule from "./libs/tracing";

registerDom();

const instrumentFetch = vi.fn<typeof tracingModule.instrumentFetch>();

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
await mock.module("./libs/tracing", () => ({
  ...tracingModule,
  instrumentFetch,
  instrumentXhr: vi.fn<typeof tracingModule.instrumentXhr>(),
  startPageload: vi.fn<typeof tracingModule.startPageload>(),
  trackNavigations: vi.fn<typeof tracingModule.trackNavigations>(),
  trackWebVitals: vi.fn<typeof tracingModule.trackWebVitals>(),
}));

const { init } = await import("./init");

describe("init", () => {
  it("should do nothing without a DSN and ignore a call after the first one with a DSN", () => {
    init();
    const missing = getClient();

    init({ dsn: "https://opf_first@ingest.test" });
    const first = getClient();
    init({ dsn: "https://opf_second@ingest.test" });

    expect(missing).toBeUndefined();
    expect(first).toBeDefined();
    expect(getClient()).toBe(first);
    expect(instrumentFetch).toHaveBeenCalledTimes(1);
  });
});
