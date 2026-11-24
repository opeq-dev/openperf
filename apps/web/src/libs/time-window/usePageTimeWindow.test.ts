import { afterEach, beforeEach, describe, expect, it, setSystemTime, vi } from "bun:test";

import { act, renderHook } from "@testing-library/react";

import { resolveTimeWindow } from "./resolveTimeWindow";
import type { TimeWindowSearch } from "./types";
import { usePageTimeWindow } from "./usePageTimeWindow";

const now = Date.parse("2026-11-20T12:00:00.020Z");

const renderWindow = (search: TimeWindowSearch, initialNow?: number) =>
  renderHook(() => usePageTimeWindow({ search, defaultRange: "1h", initialNow }));

beforeEach(() => {
  vi.useFakeTimers();
  setSystemTime(now);
});

afterEach(() => {
  vi.useRealTimers();
  setSystemTime();
});

describe("usePageTimeWindow", () => {
  it("should start from the time the loader resolved", () => {
    const loaderNow = now - 30;
    expect(renderWindow({}, loaderNow).result.current).toEqual(
      resolveTimeWindow({ search: {}, defaultRange: "1h", now: loaderNow }),
    );
  });

  it("should move a relative window forward once its step ends", () => {
    const { result } = renderWindow({ range: "1h" });
    const { stepMs, to } = result.current;
    act(() => {
      vi.advanceTimersByTime(Date.parse(to) + stepMs - now + 100);
    });
    expect(Date.parse(result.current.to) - Date.parse(to)).toBe(stepMs);
  });

  it("should not schedule updates for a custom window", () => {
    renderWindow({ from: "2026-11-01T00:00:00.000Z", to: "2026-11-02T00:00:00.000Z" });
    expect(vi.getTimerCount()).toBe(0);
  });
});
