import type { PaletteTokenName } from "@openperf/deft";

export interface ColorToken {
  contrastOn?: PaletteTokenName;
  name: PaletteTokenName;
  usage: string;
  utility: string;
}
