export const isTableFocusTargetVisible = (target: HTMLElement): boolean =>
  !target.closest("[hidden]") &&
  target.ownerDocument.defaultView?.getComputedStyle(target).display !== "none" &&
  (target.parentElement ? isTableFocusTargetVisible(target.parentElement) : true);
