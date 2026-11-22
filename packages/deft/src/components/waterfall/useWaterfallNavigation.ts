import { useCallback, useLayoutEffect, useRef, useState } from "react";

import { getVisibleWaterfallRows } from "./libs";

export const useWaterfallNavigation = () => {
  const elements = useRef(new Map<string, HTMLDivElement>());
  const rowIds = useRef<string[]>([]);
  const [, setRowIds] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string>();
  const syncRows = useCallback(() => {
    const nextIds = getVisibleWaterfallRows(elements.current).map((row) => row.id);
    const previousIds = rowIds.current;
    rowIds.current = nextIds;
    setRowIds((current) =>
      current.length === nextIds.length && current.every((id, index) => id === nextIds[index])
        ? current
        : nextIds,
    );
    setActiveId((current) => {
      if (current !== undefined && nextIds.includes(current)) {
        return current;
      }

      const previousIndex = previousIds.indexOf(current ?? "");
      const fallbackIndex = Math.min(Math.max(previousIndex, 0), nextIds.length - 1);

      return nextIds[fallbackIndex];
    });
  }, []);

  useLayoutEffect(syncRows);

  const registerRow = useCallback(
    (id: string, element: HTMLDivElement) => {
      elements.current.set(id, element);
      syncRows();

      return () => {
        elements.current.delete(id);
        syncRows();
      };
    },
    [syncRows],
  );

  const moveFocus = useCallback((id: string, step: number) => {
    const rows = getVisibleWaterfallRows(elements.current);
    const next = rows[rows.findIndex((row) => row.id === id) + step];

    if (!next) {
      return false;
    }

    setActiveId(next.id);
    next.element.focus();

    return true;
  }, []);

  return { activeId, moveFocus, registerRow, setActiveId };
};
