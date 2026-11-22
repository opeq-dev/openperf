import { paletteTokenNames } from "./constants";
import { minimalPalette } from "./schemes";
import type { AccentSchemes, PaletteSchemes } from "./types";

type Triple = [number, number, number];

const TINT_CHROMA = { light: 0.006, dark: 0.02 };

const toChannel = (hex: string, start: number) => {
  const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255;

  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
};

const toOklab = (hex: string): Triple => {
  const [red, green, blue] = [toChannel(hex, 1), toChannel(hex, 3), toChannel(hex, 5)];
  const [long, medium, short] = [
    Math.cbrt(0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue),
    Math.cbrt(0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue),
    Math.cbrt(0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue),
  ];

  return [
    0.2104542553 * long + 0.793617785 * medium - 0.0040720468 * short,
    1.9779984951 * long - 2.428592205 * medium + 0.4505937099 * short,
    0.0259040371 * long + 0.7827717662 * medium - 0.808675766 * short,
  ];
};

const toHex = ([lightness, greenRed, blueYellow]: Triple): string => {
  const [long, medium, short] = [
    (lightness + 0.3963377774 * greenRed + 0.2158037573 * blueYellow) ** 3,
    (lightness - 0.1055613458 * greenRed - 0.0638541728 * blueYellow) ** 3,
    (lightness - 0.0894841775 * greenRed - 1.291485548 * blueYellow) ** 3,
  ];
  const channels = [
    4.0767416621 * long - 3.3077115913 * medium + 0.2309699292 * short,
    -1.2684380046 * long + 2.6097574011 * medium - 0.3413193965 * short,
    -0.0041960863 * long - 0.7034186147 * medium + 1.707614701 * short,
  ];

  return channels.some((channel) => channel < -0.0005 || channel > 1.0005)
    ? toHex([lightness + (lightness > 0.5 ? -0.002 : 0.002), greenRed, blueYellow])
    : `#${channels
        .map((channel) => {
          const clamped = Math.min(1, Math.max(0, channel));

          return Math.round(
            255 * (clamped <= 0.0031308 ? clamped * 12.92 : 1.055 * clamped ** (1 / 2.4) - 0.055),
          )
            .toString(16)
            .padStart(2, "0");
        })
        .join("")}`;
};

export const toAccentPalette = (accent: AccentSchemes): PaletteSchemes => {
  const [, greenRed, blueYellow] = toOklab(accent.light["accent-emphasis"]);
  const hue = Math.atan2(blueYellow, greenRed);
  const tintScheme = (scheme: "dark" | "light") => {
    return {
      ...paletteTokenNames
        .filter((name) => name !== "fg-on-emphasis")
        .reduce(
          (tokens, name) => {
            const [lightness, tokenGreenRed, tokenBlueYellow] = toOklab(tokens[name]);

            return Math.hypot(tokenGreenRed, tokenBlueYellow) < 0.0001
              ? Object.assign(tokens, {
                  [name]: `${toHex([lightness, TINT_CHROMA[scheme] * Math.cos(hue), TINT_CHROMA[scheme] * Math.sin(hue)])}${tokens[name].slice(7)}`,
                })
              : tokens;
          },
          { ...minimalPalette[scheme] },
        ),
      ...accent[scheme],
    };
  };

  return { light: tintScheme("light"), dark: tintScheme("dark") };
};
