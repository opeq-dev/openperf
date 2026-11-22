import { tableCheckboxSelector } from "../constants";

interface RowSelectionKeyDownEvent {
  currentTarget: HTMLTableRowElement;
  key: string;
  preventDefault: () => void;
  target: EventTarget;
}

export const handleRowSelectionKeyDown = (event: RowSelectionKeyDownEvent) => {
  if (event.target !== event.currentTarget || event.key !== " ") {
    return;
  }

  const checkbox = event.currentTarget.querySelector<HTMLElement>(tableCheckboxSelector);

  if (checkbox) {
    event.preventDefault();
    checkbox.click();
  }
};
