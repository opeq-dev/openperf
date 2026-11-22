import { useContext } from "react";

import { PreferencesContext } from "./PreferencesContext";

export const usePreferences = () => {
  const value = useContext(PreferencesContext);

  if (!value) {
    throw new Error("PreferencesProvider is missing");
  }

  return value;
};
