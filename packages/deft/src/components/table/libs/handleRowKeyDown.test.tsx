import { describe, expect, it, vi } from "bun:test";

import { handleRowKeyDown } from "./handleRowKeyDown";

interface CreateKeyboardEventParams {
  currentTarget: HTMLElement;
  key: string;
  target?: EventTarget;
}

const createKeyboardEvent = ({
  currentTarget,
  key,
  target = currentTarget,
}: CreateKeyboardEventParams) => ({
  currentTarget,
  key,
  preventDefault: vi.fn<() => void>(),
  target,
});

describe("handleRowKeyDown", () => {
  it("should skip focus targets hidden by a collapsed group", () => {
    document.body.innerHTML = `
      <table>
        <tbody><tr><td><a data-table-focus id="before"></a></td></tr></tbody>
        <tbody style="display: none"><tr><td><a data-table-focus id="hidden"></a></td></tr></tbody>
        <tbody><tr><td><a data-table-focus id="after"></a></td></tr></tbody>
      </table>
    `;
    const before = document.getElementById("before");
    const after = document.getElementById("after");

    if (!before || !after) {
      throw new Error("Expected table focus targets");
    }

    handleRowKeyDown(createKeyboardEvent({ currentTarget: before, key: "ArrowDown" }));

    expect(document.activeElement).toBe(after);

    handleRowKeyDown(createKeyboardEvent({ currentTarget: after, key: "ArrowUp" }));

    expect(document.activeElement).toBe(before);
  });

  it("should leave space and enter on expandable controls to native activation", () => {
    document.body.innerHTML = `
      <table><tbody><tr>
        <td><button data-table-focus id="expand" type="button"></button></td>
        <td><button aria-checked="false" id="select" type="button"></button></td>
      </tr></tbody></table>
    `;
    const expand = document.getElementById("expand");
    const select = document.getElementById("select");
    const onSelect = vi.fn<() => void>();

    if (!expand || !select) {
      throw new Error("Expected expandable row controls");
    }

    select.addEventListener("click", onSelect);
    const space = createKeyboardEvent({ currentTarget: expand, key: " " });
    const enter = createKeyboardEvent({ currentTarget: expand, key: "Enter" });
    handleRowKeyDown(space);
    handleRowKeyDown(enter);

    expect(onSelect).not.toHaveBeenCalled();
    expect(space.preventDefault).not.toHaveBeenCalled();
    expect(enter.preventDefault).not.toHaveBeenCalled();
  });

  it("should keep focus on a row outside a table", () => {
    document.body.innerHTML = `<a data-table-focus id="row"></a><a data-table-focus id="next"></a>`;
    const row = document.getElementById("row");

    if (!row) {
      throw new Error("Expected a focus target");
    }

    const event = createKeyboardEvent({ currentTarget: row, key: "ArrowDown" });
    handleRowKeyDown(event);

    expect(event.preventDefault).not.toHaveBeenCalled();
  });

  it("should ignore arrows bubbling from nested controls", () => {
    document.body.innerHTML = `
      <table><tbody><tr><td>
        <a data-table-focus id="link"><button id="nested" type="button"></button></a>
      </td></tr></tbody></table>
    `;
    const link = document.getElementById("link");
    const nested = document.getElementById("nested");

    if (!link || !nested) {
      throw new Error("Expected nested table controls");
    }

    const event = createKeyboardEvent({ currentTarget: link, key: "ArrowDown", target: nested });
    handleRowKeyDown(event);

    expect(event.preventDefault).not.toHaveBeenCalled();
  });
});
