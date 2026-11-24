import { afterEach, describe, expect, it } from "bun:test";

import { act, cleanup, renderHook } from "@testing-library/react";

import { useWaterfallNavigation } from "./useWaterfallNavigation";

afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
});

describe("useWaterfallNavigation", () => {
  it("should move focus through registered rows and fall forward when the active row is removed", () => {
    const rows = ["a", "b", "c"].map((id) => {
      const element = document.createElement("div");
      document.body.append(element);

      return { element, id };
    });
    const { result } = renderHook(() => useWaterfallNavigation());
    let unregister: (() => void)[] = [];

    act(() => {
      unregister = rows.map((row) => result.current.registerRow(row.id, row.element));
    });

    expect(result.current.activeId).toBe("a");

    act(() => {
      result.current.moveFocus("a", 1);
    });

    expect(result.current.activeId).toBe("b");
    expect(document.activeElement).toBe(rows[1]?.element ?? null);

    const removeActive = unregister[1];

    if (!removeActive) {
      throw new Error("Expected the active row registration");
    }

    act(() => {
      removeActive();
    });

    expect(result.current.activeId).toBe("c");

    act(() => {
      unregister[0]?.();
      unregister[2]?.();
    });
  });
});
