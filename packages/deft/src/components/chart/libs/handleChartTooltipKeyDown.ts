import type { KeyboardEvent } from "react";

export interface HandleChartTooltipKeyDownParams {
  activeIndex: null | number;
  dataLength: number;
  onSelect?: (index: number) => void;
  setHoverIndex: (index: number) => void;
}

export const handleChartTooltipKeyDown = (
  event: KeyboardEvent<HTMLFieldSetElement>,
  params: HandleChartTooltipKeyDownParams,
) => {
  if ((event.key === "Enter" || event.key === " ") && params.activeIndex !== null) {
    event.preventDefault();
    params.onSelect?.(params.activeIndex);
    return;
  }

  if (params.dataLength === 0) {
    return;
  }

  let nextIndex: number;

  if (event.key === "ArrowLeft") {
    nextIndex = Math.max((params.activeIndex ?? params.dataLength) - 1, 0);
  } else if (event.key === "ArrowRight") {
    nextIndex = Math.min((params.activeIndex ?? -1) + 1, params.dataLength - 1);
  } else if (event.key === "End") {
    nextIndex = params.dataLength - 1;
  } else if (event.key === "Home") {
    nextIndex = 0;
  } else {
    return;
  }

  event.preventDefault();
  params.setHoverIndex(nextIndex);
  event.currentTarget.getElementsByTagName("input").item(nextIndex)?.focus();
};
