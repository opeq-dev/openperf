import { describe, expect, it, vi } from "bun:test";

import { act, renderHook } from "@testing-library/react";

import { useControllableState } from "./useControllableState";

describe("useControllableState", () => {
  it("should keep its own value and report changes when no value is passed", () => {
    const onChange = vi.fn<(value: string) => void>();
    const { result } = renderHook(() => useControllableState({ defaultValue: "day", onChange }));

    act(() => {
      result.current[1]("week");
    });

    expect(result.current[0]).toBe("week");
    expect(onChange.mock.calls).toEqual([["week"]]);
  });

  it("should show the passed value and only report changes when a value is passed", () => {
    const onChange = vi.fn<(value: string) => void>();
    const { result } = renderHook(() => {
      return useControllableState({ defaultValue: "day", onChange, value: "month" });
    });

    act(() => {
      result.current[1]("week");
    });

    expect(result.current[0]).toBe("month");
    expect(onChange.mock.calls).toEqual([["week"]]);
  });
});
