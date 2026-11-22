import { accentPalettes, palettes } from "@openperf/deft";

import type { Preferences } from "./preferencesSchema";

export const toThemeColors = (preferences: Preferences) => {
  const schemes =
    preferences.accent === "neutral" ? palettes.minimal : accentPalettes[preferences.accent];

  return {
    light: schemes[preferences.theme === "dark" ? "dark" : "light"]["bg-default"],
    dark: schemes[preferences.theme === "light" ? "light" : "dark"]["bg-default"],
  };
};
