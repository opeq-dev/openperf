import { afterEach, beforeEach, describe, expect, it, setSystemTime, vi } from "bun:test";

import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { renderToString } from "react-dom/server";

import { hideWindow } from "@/testing";

import { useNow } from "./useNow";

const start = Date.parse("2026-11-20T12:00:00.000Z");

const Clock = () => useNow();

beforeEach(() => {
  vi.useFakeTimers();
  setSystemTime(start);
});

afterEach(() => {
  vi.useRealTimers();
  setSystemTime();
});

describe("useNow", () => {
  it("should tick once a minute", () => {
    const { result } = renderHook(() => useNow());
    expect(result.current).toBe(start);
    act(() => {
      vi.advanceTimersByTime(59_999);
    });
    expect(result.current).toBe(start);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe(start + 60_000);
  });

  it("should share one timer between components and stop it when the last one leaves", () => {
    const first = renderHook(() => useNow());
    const second = renderHook(() => useNow());
    expect(vi.getTimerCount()).toBe(1);
    first.unmount();
    expect(vi.getTimerCount()).toBe(1);
    second.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("should read the clock on every server render", () => {
    hideWindow();
    setSystemTime(start + 5000);
    expect(renderToString(createElement(Clock))).toBe(String(start + 5000));
  });
});
