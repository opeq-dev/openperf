const overlayRoles = new Set(["dialog", "alertdialog", "menu"]);

const isOverlayElement = (element: Element | null): boolean =>
  element !== null &&
  (overlayRoles.has(element.getAttribute("role") ?? "") || isOverlayElement(element.parentElement));

export const isOverlayEvent = (event: Pick<Event, "target">) =>
  event.target instanceof Element && isOverlayElement(event.target);
