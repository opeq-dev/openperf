import { waterfallRowSteps } from "../constants";

export interface HandleWaterfallKeyDownParams {
  expanded?: boolean;
  onMove: (step: number) => boolean;
  onSelect?: () => void;
  onToggle?: () => void;
}

interface WaterfallKeyDownEvent {
  currentTarget: HTMLDivElement;
  key: string;
  preventDefault: () => void;
  target: EventTarget;
}

export const handleWaterfallKeyDown = (
  event: WaterfallKeyDownEvent,
  params: HandleWaterfallKeyDownParams,
) => {
  if (event.target !== event.currentTarget) {
    return;
  }

  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    params.onSelect?.();

    return;
  }

  if (
    (event.key === "ArrowRight" && params.expanded === false) ||
    (event.key === "ArrowLeft" && params.expanded)
  ) {
    event.preventDefault();
    params.onToggle?.();

    return;
  }

  const step = Object.entries(waterfallRowSteps).find(([key]) => key === event.key)?.[1];

  if (step !== undefined && params.onMove(step)) {
    event.preventDefault();
  }
};
