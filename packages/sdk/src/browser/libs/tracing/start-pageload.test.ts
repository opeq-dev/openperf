import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import { createTestClient } from "../testing";
import { IDLE_TIMEOUT_MS } from "../transactions/constants";
import { startPageload } from "./start-pageload";

const readDurationMs = async (readExport: () => Promise<{ spans: { durationNs: number }[] }>) => {
  const { spans } = await readExport();
  return spans.map((span) => span.durationNs / 1e6);
};

const stubNavigationEntries = (entries: object[]) => {
  Object.defineProperty(performance, "getEntriesByType", {
    configurable: true,
    value: (type: string) => (type === "navigation" ? entries : []),
  });
};

describe("startPageload", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    Reflect.deleteProperty(performance, "getEntriesByType");
  });

  it("should end the span at the navigation load end when the page has already loaded", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    vi.spyOn(document, "readyState", "get").mockReturnValue("complete");
    const loadEventEnd = Math.floor(performance.now() / 2);
    stubNavigationEntries([{ loadEventEnd }]);
    const { client, readExport } = createTestClient();

    startPageload(client);
    vi.advanceTimersByTime(IDLE_TIMEOUT_MS);

    expect((await readDurationMs(readExport)).map((durationMs) => Math.round(durationMs))).toEqual([
      loadEventEnd,
    ]);
  });

  it.each([
    { when: "the navigation entry has no load end", entries: [{ loadEventEnd: 0 }] },
    { when: "the browser has no navigation entry", entries: [] },
  ])("should end the span now when the page has already loaded and $when", async ({ entries }) => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    vi.spyOn(document, "readyState", "get").mockReturnValue("complete");
    stubNavigationEntries(entries);
    const { client, readExport } = createTestClient();
    const beforeMs = performance.now();

    startPageload(client);
    const afterMs = performance.now();
    vi.advanceTimersByTime(IDLE_TIMEOUT_MS);
    const [durationMs] = await readDurationMs(readExport);

    expect(durationMs).toBeGreaterThanOrEqual(beforeMs - 1);
    expect(durationMs).toBeLessThanOrEqual(afterMs + 1);
  });

  it("should keep the span open until the load event when the page is still loading", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    vi.spyOn(document, "readyState", "get").mockReturnValue("interactive");
    const { client, readExport } = createTestClient();

    startPageload(client);
    vi.advanceTimersByTime(IDLE_TIMEOUT_MS * 2);
    const pending = await readExport();
    const beforeLoadMs = performance.now();
    dispatchEvent(new Event("load"));
    vi.advanceTimersByTime(IDLE_TIMEOUT_MS);
    const [durationMs] = await readDurationMs(readExport);

    expect(pending.spans).toEqual([]);
    expect(durationMs).toBeGreaterThanOrEqual(beforeLoadMs - 1);
  });
});
