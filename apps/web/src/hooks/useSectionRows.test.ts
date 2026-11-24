import { describe, expect, it } from "bun:test";

import { act, renderHook } from "@testing-library/react";

import { useSectionRows } from "./useSectionRows";

describe("useSectionRows", () => {
  it("should show only the first rows until expanded", () => {
    const { result } = renderHook(() => useSectionRows([1, 2, 3], 2));
    expect(result.current).toMatchObject({ rows: [1, 2], expanded: false, collapsible: true });
    act(() => result.current.toggle());
    expect(result.current).toMatchObject({ rows: [1, 2, 3], expanded: true });
    act(() => result.current.toggle());
    expect(result.current.rows).toEqual([1, 2]);
  });

  it("should not offer to expand rows that already fit", () => {
    const { result } = renderHook(() => useSectionRows([1, 2], 2));
    expect(result.current).toMatchObject({ rows: [1, 2], collapsible: false });
  });
});
