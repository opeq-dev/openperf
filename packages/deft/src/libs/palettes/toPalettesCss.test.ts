import { describe, expect, it } from "bun:test";

import { accentPalettes } from "./accentPalettes";
import { palettes } from "./palettes";
import { basePalette } from "./schemes";
import { toPalettesCss } from "./toPalettesCss";

describe("toPalettesCss", () => {
  it("should match the committed stylesheet when palettes are regenerated", async () => {
    expect(toPalettesCss({ accentPalettes, base: basePalette, palettes })).toBe(
      await Bun.file(new URL("../../styles/palettes.gen.css", import.meta.url)).text(),
    );
  });
});
