import { describe, expect, it, vi } from "vite-plus/test";

import { handleRowSelectionKeyDown } from "./handleRowSelectionKeyDown";

const createRow = () => {
  document.body.innerHTML = `
    <table><tbody><tr>
      <td><button aria-checked="false" id="select" type="button"></button></td>
    </tr></tbody></table>
  `;
  const row = document.querySelector("tr");
  const checkbox = document.getElementById("select");

  if (!row || !checkbox) {
    throw new Error("Expected a selectable table row");
  }

  return { checkbox, row };
};

const createKeyboardEvent = (row: HTMLTableRowElement, target: EventTarget) => ({
  currentTarget: row,
  key: " ",
  preventDefault: vi.fn<() => void>(),
  target,
});

describe("handleRowSelectionKeyDown", () => {
  it("should select a focused selectable row with space", () => {
    const { checkbox, row } = createRow();
    const onSelect = vi.fn<() => void>();
    checkbox.addEventListener("click", onSelect);
    const event = createKeyboardEvent(row, row);

    handleRowSelectionKeyDown(event);

    expect(onSelect).toHaveBeenCalledOnce();
    expect(event.preventDefault).toHaveBeenCalledOnce();
  });

  it("should preserve space on nested row controls", () => {
    const { checkbox, row } = createRow();
    const onSelect = vi.fn<() => void>();
    checkbox.addEventListener("click", onSelect);
    const event = createKeyboardEvent(row, checkbox);

    handleRowSelectionKeyDown(event);

    expect(onSelect).not.toHaveBeenCalled();
    expect(event.preventDefault).not.toHaveBeenCalled();
  });
});
