import { paletteTokenNames } from "./constants";
import type { AccentPalettes, Palettes, PaletteSchemes } from "./types";

interface ToPalettesCssParams {
  accentPalettes: AccentPalettes;
  base: PaletteSchemes;
  palettes: Palettes;
}

const toRule = (selectors: string[], declarations: string[]) =>
  `${selectors.join(",\n")} {\n${declarations.map((declaration) => `  ${declaration};`).join("\n")}\n}\n`;

const toSchemeDeclarations = (schemes: PaletteSchemes) =>
  (["light", "dark"] as const).flatMap((scheme) =>
    paletteTokenNames.map((name) => `--${scheme}-${name}: ${schemes[scheme][name]}`),
  );

export const toPalettesCss = ({ accentPalettes, base, palettes }: ToPalettesCssParams) =>
  [
    toRule(
      [":root", ":host", "[data-theme]", "[data-palette]", "[data-accent]"],
      paletteTokenNames.map(
        (name) => `--${name}: light-dark(var(--light-${name}), var(--dark-${name}))`,
      ),
    ),
    toRule([":root", ":host"], toSchemeDeclarations(base)),
    ...Object.entries(palettes).map(([id, schemes]) =>
      toRule([`[data-palette="${id}"]`], toSchemeDeclarations(schemes)),
    ),
    ...Object.entries(accentPalettes).map(([id, schemes]) =>
      toRule([`[data-accent="${id}"]`], toSchemeDeclarations(schemes)),
    ),
  ].join("\n");
