import { accents } from "./accents";
import { toAccentPalette } from "./toAccentPalette";
import type { AccentPalettes } from "./types";

export const accentPalettes: AccentPalettes = {
  cobalt: toAccentPalette(accents.cobalt),
  orange: toAccentPalette(accents.orange),
  amber: toAccentPalette(accents.amber),
  green: toAccentPalette(accents.green),
  teal: toAccentPalette(accents.teal),
  violet: toAccentPalette(accents.violet),
  pink: toAccentPalette(accents.pink),
};
