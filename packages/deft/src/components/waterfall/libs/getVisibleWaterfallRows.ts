const isVisible = (element: HTMLElement): boolean =>
  !element.closest("[hidden]") &&
  element.ownerDocument.defaultView?.getComputedStyle(element).display !== "none" &&
  (element.parentElement ? isVisible(element.parentElement) : true);

export const getVisibleWaterfallRows = (rows: ReadonlyMap<string, HTMLDivElement>) =>
  [...rows.entries()]
    .filter(([, element]) => isVisible(element))
    .toSorted(([, first], [, second]) => {
      const node = first.ownerDocument.defaultView?.Node;
      const position = first.compareDocumentPosition(second);

      if (node && position & node.DOCUMENT_POSITION_FOLLOWING) {
        return -1;
      }

      if (node && position & node.DOCUMENT_POSITION_PRECEDING) {
        return 1;
      }

      return 0;
    })
    .map(([id, element]) => ({ element, id }));
