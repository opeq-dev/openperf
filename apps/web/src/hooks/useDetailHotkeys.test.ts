import { describe, expect, it, vi } from "bun:test";

import { renderHook } from "@testing-library/react";

import { useDetailHotkeys } from "./useDetailHotkeys";

describe("useDetailHotkeys", () => {
  it.each<{ expected: { back: number; copyLink: number }; key: KeyboardEventInit; name: string }>([
    {
      name: "go back to the list on U",
      key: { key: "u", code: "KeyU" },
      expected: { back: 1, copyLink: 0 },
    },
    {
      name: "copy the link on Shift+C",
      key: { key: "C", code: "KeyC", shiftKey: true },
      expected: { back: 0, copyLink: 1 },
    },
  ])("should $name", ({ key, expected }) => {
    const onBack = vi.fn<() => void>();
    const onCopyLink = vi.fn<() => void>();
    renderHook(() => useDetailHotkeys({ onBack, onCopyLink }));
    document.body.dispatchEvent(
      new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...key }),
    );
    expect({ back: onBack.mock.calls.length, copyLink: onCopyLink.mock.calls.length }).toEqual(
      expected,
    );
  });
});
