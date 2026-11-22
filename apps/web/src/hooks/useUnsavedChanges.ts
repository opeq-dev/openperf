import { useState } from "react";

import type { UnsavedChangesState } from "./types";

export const useUnsavedChanges = (dirty: boolean): UnsavedChangesState => {
  const [shakes, setShakes] = useState(0);

  if (!dirty && shakes > 0) {
    setShakes(0);
  }

  return { dirty, shakes, shake: () => setShakes((count) => count + 1) };
};
