import { describe, expect, it } from "vite-plus/test";

import { accentPalettes } from "./accentPalettes";
import { hues, type PaletteTokenName } from "./constants";
import { getContrast } from "./getContrast";
import { palettes } from "./palettes";
import { basePalette } from "./schemes";

const textPairs: [PaletteTokenName, PaletteTokenName][] = [
  ["fg-default", "bg-default"],
  ["fg-secondary", "bg-default"],
  ["fg-muted", "bg-inset"],
  ["fg-placeholder", "bg-field"],
  ["accent-fg", "bg-default"],
  ["fg-on-emphasis", "accent-emphasis"],
  ["success-fg", "bg-default"],
];

const statePairs: [PaletteTokenName, PaletteTokenName][] = [
  ["warning-fg", "warning-muted"],
  ["danger-fg", "danger-muted"],
];

const namedPalettes = [
  ...Object.entries({ base: basePalette, ...palettes }),
  ...Object.entries(accentPalettes).map(([id, schemes]) => [`${id} accent`, schemes] as const),
].flatMap(([id, schemes]) =>
  (["light", "dark"] as const).map((scheme) => [`${id} ${scheme}`, schemes[scheme]] as const),
);

describe("palettes", () => {
  it.each(namedPalettes)("should keep text at 4.5:1 or more in the %s palette", (_, tokens) => {
    expect(
      textPairs.filter(
        ([foreground, background]) => getContrast(tokens[foreground], tokens[background]) < 4.5,
      ),
    ).toEqual([]);
  });

  it.each(namedPalettes)(
    "should keep state colours at 3:1 or more on their fills in the %s palette",
    (_, tokens) => {
      expect(
        statePairs.filter(
          ([foreground, background]) => getContrast(tokens[foreground], tokens[background]) < 3,
        ),
      ).toEqual([]);
    },
  );

  it.each(namedPalettes)(
    "should keep hue icons at 3:1 or more on their fills in the %s palette",
    (_, tokens) => {
      expect(
        hues.filter((hue) => getContrast(tokens[`hue-${hue}-fg`], tokens[`hue-${hue}-muted`]) < 3),
      ).toEqual([]);
    },
  );
});
