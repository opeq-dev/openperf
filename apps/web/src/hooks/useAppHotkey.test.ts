import { describe, expect, it, vi } from "bun:test";

import { renderHook } from "@testing-library/react";

import { useAppHotkey } from "./useAppHotkey";

const press = (target: Element, init: KeyboardEventInit) =>
  target.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init }));

const renderHotkey = (enabled?: boolean) => {
  const onTrigger = vi.fn<() => void>();
  renderHook(() => useAppHotkey({ id: "detail.back", onTrigger, enabled }));
  return onTrigger;
};

describe("useAppHotkey", () => {
  it("should run the action on its shortcut", () => {
    const onTrigger = renderHotkey();
    press(document.body, { key: "u", code: "KeyU" });
    expect(onTrigger).toHaveBeenCalledTimes(1);
  });

  it("should ignore the shortcut inside a dialog", () => {
    const onTrigger = renderHotkey();
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    const button = document.createElement("button");
    dialog.append(button);
    document.body.append(dialog);
    press(button, { key: "u", code: "KeyU" });
    dialog.remove();
    expect(onTrigger).not.toHaveBeenCalled();
  });

  it("should ignore the shortcut while disabled", () => {
    const onTrigger = renderHotkey(false);
    press(document.body, { key: "u", code: "KeyU" });
    expect(onTrigger).not.toHaveBeenCalled();
  });
});
