import { afterEach, beforeEach, describe, expect, it, vi } from "bun:test";

import { act, render, renderHook } from "@testing-library/react";

import { useElementSize } from "./useElementSize";

const observers: { callback: ResizeObserverCallback; observed: Element[] }[] = [];
const disconnect = vi.fn<() => void>();
const OriginalResizeObserver = globalThis.ResizeObserver;

class FakeResizeObserver {
  readonly entry: { callback: ResizeObserverCallback; observed: Element[] };

  constructor(callback: ResizeObserverCallback) {
    this.entry = { callback, observed: [] };
    observers.push(this.entry);
  }

  disconnect() {
    disconnect();
  }

  observe(target: Element) {
    this.entry.observed.push(target);
  }

  unobserve() {}
}

const Measured = () => {
  const [ref, size] = useElementSize<HTMLDivElement>();
  return <div data-height={size.height} data-testid="measured" data-width={size.width} ref={ref} />;
};

const readSize = (element: HTMLElement) => {
  return [element.dataset.width, element.dataset.height];
};

describe("useElementSize", () => {
  beforeEach(() => {
    disconnect.mockClear();
    observers.length = 0;
    Reflect.set(globalThis, "ResizeObserver", FakeResizeObserver);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, 0, 320, 180),
    );
  });

  afterEach(() => {
    Reflect.set(globalThis, "ResizeObserver", OriginalResizeObserver);
    vi.restoreAllMocks();
  });

  it("should start from the measured size and observe the element when it mounts", () => {
    const { getByTestId } = render(<Measured />);
    const element = getByTestId("measured");

    expect(readSize(element)).toEqual(["320", "180"]);
    expect(observers.flatMap(({ observed }) => observed)).toEqual([element]);
  });

  it("should follow the size the observer reports and ignore an empty report", () => {
    const { getByTestId } = render(<Measured />);
    const element = getByTestId("measured");

    act(() => {
      observers.forEach(({ callback }) => {
        callback([], new FakeResizeObserver(() => undefined));
      });
    });

    expect(readSize(element)).toEqual(["320", "180"]);

    act(() => {
      observers.forEach(({ callback }) => {
        callback(
          [
            {
              borderBoxSize: [],
              contentBoxSize: [],
              contentRect: new DOMRect(0, 0, 640, 360),
              devicePixelContentBoxSize: [],
              target: element,
            },
          ],
          new FakeResizeObserver(() => undefined),
        );
      });
    });

    expect(readSize(element)).toEqual(["640", "360"]);
  });

  it("should stop observing when it unmounts", () => {
    const { unmount } = render(<Measured />);

    unmount();

    expect(disconnect).toHaveBeenCalledOnce();
  });

  it("should report a zero size without observing when the ref is not attached", () => {
    const { result } = renderHook(() => useElementSize<HTMLDivElement>());

    expect(result.current[1]).toEqual({ height: 0, width: 0 });
    expect(observers.flatMap(({ observed }) => observed)).toEqual([]);
  });
});
