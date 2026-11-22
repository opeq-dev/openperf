import { describe, expect, it } from "vite-plus/test";

import { isOverlayEvent } from "./isOverlayEvent";

const createButtonIn = (role?: string) => {
  const container = document.createElement("div");
  const button = document.createElement("button");

  if (role) {
    container.setAttribute("role", role);
  }

  container.append(button);
  document.body.append(container);

  return button;
};

describe("isOverlayEvent", () => {
  it.each(["dialog", "alertdialog", "menu"])("should detect a key pressed inside a %s", (role) => {
    expect(isOverlayEvent({ target: createButtonIn(role) })).toBe(true);
  });

  it("should ignore a key pressed on the page", () => {
    expect(isOverlayEvent({ target: createButtonIn() })).toBe(false);
  });

  it("should ignore a key dispatched on the document", () => {
    expect(isOverlayEvent({ target: document })).toBe(false);
  });
});
