import { describe, expect, it, vi } from "bun:test";

import { handleWaterfallKeyDown } from "./handleWaterfallKeyDown";

interface CreateKeyboardEventParams {
  currentTarget: HTMLDivElement;
  key: string;
  target: EventTarget;
}

const createKeyboardEvent = ({ currentTarget, key, target }: CreateKeyboardEventParams) => ({
  currentTarget,
  key,
  preventDefault: vi.fn<() => void>(),
  target,
});

describe("handleWaterfallKeyDown", () => {
  it("should preserve native keyboard activation on nested controls", () => {
    const row = document.createElement("div");
    const button = document.createElement("button");
    const onSelect = vi.fn<() => void>();
    const onToggle = vi.fn<() => void>();
    const onMove = vi.fn<(step: number) => boolean>();
    row.append(button);

    const enter = createKeyboardEvent({ currentTarget: row, key: "Enter", target: button });
    const space = createKeyboardEvent({ currentTarget: row, key: " ", target: button });
    handleWaterfallKeyDown(enter, { expanded: false, onMove, onSelect, onToggle });
    handleWaterfallKeyDown(space, { expanded: false, onMove, onSelect, onToggle });

    expect(enter.preventDefault).not.toHaveBeenCalled();
    expect(space.preventDefault).not.toHaveBeenCalled();

    expect(onSelect).not.toHaveBeenCalled();
    expect(onToggle).not.toHaveBeenCalled();
    expect(onMove).not.toHaveBeenCalled();
  });

  it("should move focus with arrows on the row itself", () => {
    const row = document.createElement("div");
    const onMove = vi.fn<(step: number) => boolean>(() => true);
    const down = createKeyboardEvent({ currentTarget: row, key: "ArrowDown", target: row });
    const up = createKeyboardEvent({ currentTarget: row, key: "ArrowUp", target: row });

    handleWaterfallKeyDown(down, { onMove });
    handleWaterfallKeyDown(up, { onMove });

    expect(onMove.mock.calls).toEqual([[1], [-1]]);
    expect(down.preventDefault).toHaveBeenCalledOnce();
    expect(up.preventDefault).toHaveBeenCalledOnce();
  });

  it.each(["Enter", " "])("should select the row when %p is pressed on the row itself", (key) => {
    const row = document.createElement("div");
    const onSelect = vi.fn<() => void>();
    const onToggle = vi.fn<() => void>();
    const event = createKeyboardEvent({ currentTarget: row, key, target: row });

    handleWaterfallKeyDown(event, { expanded: false, onMove: () => true, onSelect, onToggle });

    expect(onSelect).toHaveBeenCalledOnce();
    expect(onToggle).not.toHaveBeenCalled();
    expect(event.preventDefault).toHaveBeenCalledOnce();
  });

  it.each([
    { key: "ArrowRight", expanded: false },
    { key: "ArrowLeft", expanded: true },
  ])(
    "should toggle the row when $key is pressed and expanded is $expanded",
    ({ key, expanded }) => {
      const row = document.createElement("div");
      const onMove = vi.fn<(step: number) => boolean>(() => true);
      const onToggle = vi.fn<() => void>();
      const event = createKeyboardEvent({ currentTarget: row, key, target: row });

      handleWaterfallKeyDown(event, { expanded, onMove, onToggle });

      expect(onToggle).toHaveBeenCalledOnce();
      expect(onMove).not.toHaveBeenCalled();
      expect(event.preventDefault).toHaveBeenCalledOnce();
    },
  );

  it.each([
    { key: "ArrowRight", expanded: true },
    { key: "ArrowLeft", expanded: false },
    { key: "ArrowLeft", expanded: undefined },
  ])("should leave $key to the browser when expanded is $expanded", ({ key, expanded }) => {
    const row = document.createElement("div");
    const onMove = vi.fn<(step: number) => boolean>(() => true);
    const onToggle = vi.fn<() => void>();
    const event = createKeyboardEvent({ currentTarget: row, key, target: row });

    handleWaterfallKeyDown(event, { expanded, onMove, onToggle });

    expect(onToggle).not.toHaveBeenCalled();
    expect(onMove).not.toHaveBeenCalled();
    expect(event.preventDefault).not.toHaveBeenCalled();
  });

  it("should keep the default of an arrow when there is no row to move to", () => {
    const row = document.createElement("div");
    const onMove = vi.fn<(step: number) => boolean>(() => false);
    const event = createKeyboardEvent({ currentTarget: row, key: "ArrowDown", target: row });

    handleWaterfallKeyDown(event, { onMove });

    expect(onMove.mock.calls).toEqual([[1]]);
    expect(event.preventDefault).not.toHaveBeenCalled();
  });
});
