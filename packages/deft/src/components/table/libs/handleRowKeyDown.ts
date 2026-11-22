import { tableFocusSelector, tableRowSteps } from "../constants";
import { isTableFocusTargetVisible } from "./isTableFocusTargetVisible";

interface RowKeyDownEvent {
  currentTarget: HTMLElement;
  key: string;
  preventDefault: () => void;
  target: EventTarget;
}

export const handleRowKeyDown = (event: RowKeyDownEvent) => {
  if (event.target !== event.currentTarget) {
    return;
  }

  const step = Object.entries(tableRowSteps).find(([key]) => key === event.key)?.[1];
  const targets = [
    ...(event.currentTarget.closest("table")?.querySelectorAll<HTMLElement>(tableFocusSelector) ??
      []),
  ].filter((target) => isTableFocusTargetVisible(target));
  const next =
    step === undefined ? undefined : targets[targets.indexOf(event.currentTarget) + step];

  if (next) {
    event.preventDefault();
    next.focus();
  }
};
