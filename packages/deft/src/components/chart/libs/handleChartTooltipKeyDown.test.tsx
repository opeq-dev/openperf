import { describe, expect, it, vi } from "bun:test";

import { fireEvent, render } from "@testing-library/react";

import { handleChartTooltipKeyDown } from "./handleChartTooltipKeyDown";

interface RenderTooltipParams {
  activeIndex: null | number;
  dataLength: number;
}

const renderTooltip = ({ activeIndex, dataLength }: RenderTooltipParams) => {
  const onSelect = vi.fn<(index: number) => void>();
  const setHoverIndex = vi.fn<(index: number) => void>();
  const { container } = render(
    <fieldset
      aria-label="Chart data"
      onKeyDown={(event) => {
        handleChartTooltipKeyDown(event, { activeIndex, dataLength, onSelect, setHoverIndex });
      }}
      role="radiogroup"
    >
      {Array.from({ length: dataLength }, (_, index) => (
        <input aria-label={String(index)} key={index} type="radio" />
      ))}
    </fieldset>,
  );
  const fieldset = container.querySelector("fieldset");

  if (!fieldset) {
    throw new Error("Expected the tooltip fieldset");
  }

  return { fieldset, inputs: [...fieldset.querySelectorAll("input")], onSelect, setHoverIndex };
};

describe("handleChartTooltipKeyDown", () => {
  it.each([
    { key: "ArrowLeft", activeIndex: null, expected: 3 },
    { key: "ArrowLeft", activeIndex: 2, expected: 1 },
    { key: "ArrowLeft", activeIndex: 0, expected: 0 },
    { key: "ArrowRight", activeIndex: null, expected: 0 },
    { key: "ArrowRight", activeIndex: 1, expected: 2 },
    { key: "ArrowRight", activeIndex: 3, expected: 3 },
    { key: "Home", activeIndex: 2, expected: 0 },
    { key: "End", activeIndex: 0, expected: 3 },
  ])(
    "should hover and focus point $expected when $key is pressed on point $activeIndex",
    ({ key, activeIndex, expected }) => {
      const { fieldset, inputs, setHoverIndex } = renderTooltip({ activeIndex, dataLength: 4 });

      expect(fireEvent.keyDown(fieldset, { key })).toBe(false);
      expect(setHoverIndex.mock.calls).toEqual([[expected]]);
      expect(document.activeElement).toBe(inputs[expected] ?? null);
    },
  );

  it.each(["Enter", " "])("should select the active point when %p is pressed", (key) => {
    const { fieldset, onSelect, setHoverIndex } = renderTooltip({ activeIndex: 2, dataLength: 4 });

    expect(fireEvent.keyDown(fieldset, { key })).toBe(false);
    expect(onSelect.mock.calls).toEqual([[2]]);
    expect(setHoverIndex).not.toHaveBeenCalled();
  });

  it.each([
    {
      when: "Enter is pressed without an active point",
      key: "Enter",
      activeIndex: null,
      length: 4,
    },
    {
      when: "an arrow is pressed on an empty chart",
      key: "ArrowRight",
      activeIndex: null,
      length: 0,
    },
    { when: "another key is pressed", key: "Tab", activeIndex: 1, length: 4 },
  ])("should leave the key to the browser when $when", ({ key, activeIndex, length }) => {
    const { fieldset, onSelect, setHoverIndex } = renderTooltip({
      activeIndex,
      dataLength: length,
    });

    expect(fireEvent.keyDown(fieldset, { key })).toBe(true);
    expect(onSelect).not.toHaveBeenCalled();
    expect(setHoverIndex).not.toHaveBeenCalled();
  });
});
