import type { BrowserClient } from "../client";
import { describeElement } from "./describe-element";

export const recordClicks = (client: BrowserClient): void => {
  document.addEventListener(
    "click",
    (event) => {
      if (event.target instanceof Element) {
        client.addBreadcrumb({ category: "ui.click", message: describeElement(event.target) });
      }
    },
    { capture: true },
  );
};
