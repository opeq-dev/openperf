import { describe, expect, it } from "bun:test";

import { act, renderHook } from "@testing-library/react";

import { useUnsavedChanges } from "./useUnsavedChanges";

describe("useUnsavedChanges", () => {
  it("should count each attempt to leave with unsaved changes", () => {
    const { result } = renderHook(() => useUnsavedChanges(true));
    act(() => result.current.shake());
    act(() => result.current.shake());
    expect(result.current).toMatchObject({ dirty: true, shakes: 2 });
  });

  it("should forget the attempts once the changes are saved", () => {
    const { result, rerender } = renderHook((dirty: boolean) => useUnsavedChanges(dirty), {
      initialProps: true,
    });
    act(() => result.current.shake());
    rerender(false);
    expect(result.current).toMatchObject({ dirty: false, shakes: 0 });
  });
});
