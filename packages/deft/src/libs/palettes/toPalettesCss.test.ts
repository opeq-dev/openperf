import { describe, expect, it } from "vite-plus/test";

import { accentPalettes } from "./accentPalettes";
import { palettes } from "./palettes";
import { basePalette } from "./schemes";
import { toPalettesCss } from "./toPalettesCss";

describe("toPalettesCss", () => {
  it("should match the committed stylesheet when palettes are regenerated", async () => {
    await expect(
      toPalettesCss({ accentPalettes, base: basePalette, palettes }),
    ).toMatchFileSnapshot("../../styles/palettes.gen.css");
  });
});
