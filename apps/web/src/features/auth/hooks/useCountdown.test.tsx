import { afterEach, beforeEach, describe, expect, it, vi } from "bun:test";

import { act, renderHook } from "@testing-library/react";

import { useCountdown } from "./useCountdown";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

const advance = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

describe("useCountdown", () => {
  it("should count the seconds down and stop at zero", () => {
    const { result } = renderHook(() => useCountdown(3));
    expect(result.current.remaining).toBe(3);
    advance(1000);
    expect(result.current.remaining).toBe(2);
    advance(5000);
    expect(result.current.remaining).toBe(0);
  });

  it("should start over when restarted", () => {
    const { result } = renderHook(() => useCountdown(3));
    advance(3000);
    act(() => result.current.restart());
    expect(result.current.remaining).toBe(3);
    advance(1000);
    expect(result.current.remaining).toBe(2);
  });
});
