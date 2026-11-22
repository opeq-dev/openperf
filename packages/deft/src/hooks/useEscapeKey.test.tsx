import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import { useEscapeKey } from "./useEscapeKey";

afterEach(cleanup);

const renderEscapeKey = () => {
  const onEscape = vi.fn<() => void>();
  renderHook(() => useEscapeKey({ enabled: true, onEscape }));
  return onEscape;
};

describe("useEscapeKey", () => {
  it("should invoke the callback for a normal Escape key", () => {
    const onEscape = renderEscapeKey();

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));

    expect(onEscape).toHaveBeenCalledTimes(1);
  });

  it("should ignore Escape while composing", () => {
    const onEscape = renderEscapeKey();

    document.dispatchEvent(new KeyboardEvent("keydown", { isComposing: true, key: "Escape" }));

    expect(onEscape).not.toHaveBeenCalled();
  });

  it("should ignore an already prevented Escape key", () => {
    const onEscape = renderEscapeKey();
    const event = new KeyboardEvent("keydown", { cancelable: true, key: "Escape" });
    event.preventDefault();

    document.dispatchEvent(event);

    expect(onEscape).not.toHaveBeenCalled();
  });
});
