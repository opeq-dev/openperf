import { afterEach, describe, expect, it, vi } from "bun:test";

import { act, renderHook } from "@testing-library/react";

import { useFullscreen } from "./useFullscreen";

const setFullscreenElement = (element: Element | null) => {
  Object.defineProperty(document, "fullscreenElement", { configurable: true, value: element });
};

afterEach(() => {
  Reflect.deleteProperty(document, "fullscreenElement");
  Reflect.deleteProperty(document, "exitFullscreen");
});

describe("useFullscreen", () => {
  it("should put the element in fullscreen when nothing is", () => {
    setFullscreenElement(null);
    const element = document.createElement("div");
    const request = vi.fn(() => Promise.resolve());
    element.requestFullscreen = request;
    const { result } = renderHook(() => useFullscreen(element));

    result.current.toggle();

    expect(result.current.active).toBe(false);
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("should leave fullscreen when it is active", () => {
    const element = document.createElement("div");
    setFullscreenElement(element);
    const exit = vi.fn(() => Promise.resolve());
    document.exitFullscreen = exit;
    const { result } = renderHook(() => useFullscreen(element));

    result.current.toggle();

    expect(result.current.active).toBe(true);
    expect(exit).toHaveBeenCalledTimes(1);
  });

  it("should follow fullscreen changes made outside the toggle", () => {
    setFullscreenElement(null);
    const element = document.createElement("div");
    const { result } = renderHook(() => useFullscreen(element));

    act(() => {
      setFullscreenElement(element);
      document.dispatchEvent(new Event("fullscreenchange"));
    });

    expect(result.current.active).toBe(true);
  });
});
