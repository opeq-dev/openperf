import { useBlocker } from "@tanstack/react-router";

import type { UnsavedChangesState } from "./types";

export const useBlockUnsavedChanges = (changes: UnsavedChangesState) =>
  useBlocker({
    shouldBlockFn: () => {
      changes.shake();
      return true;
    },
    disabled: !changes.dirty,
    enableBeforeUnload: changes.dirty,
  });
