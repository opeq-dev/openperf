import { describe, expect, it, vi } from "vite-plus/test";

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
});
