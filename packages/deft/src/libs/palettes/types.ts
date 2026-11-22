import type { Accent, AccentTokenName, Palette, PaletteTokenName } from "./constants";

export type AccentPalettes = Record<Accent, PaletteSchemes>;

export type Accents = Record<Accent, AccentSchemes>;

export interface AccentSchemes {
  dark: AccentTokens;
  light: AccentTokens;
}

export type Palettes = Record<Palette, PaletteSchemes>;

export interface PaletteSchemes {
  dark: PaletteTokens;
  light: PaletteTokens;
}

export type PaletteTokens = Record<PaletteTokenName, string>;

type AccentTokens = Record<AccentTokenName, string>;
