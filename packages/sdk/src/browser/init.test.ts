import { describe, expect, it, vi } from "vite-plus/test";

import { getClient } from "../core";
import { init } from "./init";
import { instrumentFetch } from "./libs/tracing";

vi.mock("./libs/breadcrumbs", () => {
  return {
    recordClicks: vi.fn<() => void>(),
    recordConsole: vi.fn<() => void>(),
    recordNavigations: vi.fn<() => void>(),
  };
});
vi.mock(import("./libs/errors"), async (importOriginal) => {
  return { ...(await importOriginal()), instrumentErrors: vi.fn<() => void>() };
});
vi.mock("./libs/history", () => ({ HistoryObserver: class {} }));
vi.mock(import("./libs/tracing"), async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    instrumentFetch: vi.fn<typeof original.instrumentFetch>(),
    instrumentXhr: vi.fn<typeof original.instrumentXhr>(),
    startPageload: vi.fn<typeof original.startPageload>(),
    trackNavigations: vi.fn<typeof original.trackNavigations>(),
    trackWebVitals: vi.fn<typeof original.trackWebVitals>(),
  };
});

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
