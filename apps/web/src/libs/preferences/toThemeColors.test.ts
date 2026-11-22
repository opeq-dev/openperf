import { accentPalettes, palettes } from "@openperf/deft";
import { describe, expect, it } from "vite-plus/test";

import { preferencesSchema } from "./preferencesSchema";
import { toThemeColors } from "./toThemeColors";

const preferences = preferencesSchema.parse({});

describe("toThemeColors", () => {
  it("should follow both schemes when the theme follows the system", () => {
    expect(toThemeColors(preferences)).toEqual({
      light: accentPalettes.cobalt.light["bg-default"],
      dark: accentPalettes.cobalt.dark["bg-default"],
    });
  });

  it("should use the untinted greys when the accent is neutral", () => {
    expect(toThemeColors({ ...preferences, accent: "neutral" })).toEqual({
      light: palettes.minimal.light["bg-default"],
      dark: palettes.minimal.dark["bg-default"],
    });
  });

  it.each(["light", "dark"] as const)(
    "should use the %s scheme for both media when the theme is %s",
    (theme) => {
      expect(toThemeColors({ ...preferences, theme })).toEqual({
        light: accentPalettes.cobalt[theme]["bg-default"],
        dark: accentPalettes.cobalt[theme]["bg-default"],
      });
    },
  );
});
