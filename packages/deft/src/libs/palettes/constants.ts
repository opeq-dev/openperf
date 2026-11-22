export const paletteIds = [
  "canyon",
  "cove",
  "dunes",
  "frost",
  "lupine",
  "mesa",
  "minimal",
  "valley",
] as const;

export const accentIds = ["cobalt", "orange", "amber", "green", "teal", "violet", "pink"] as const;

export const hues = ["red", "orange", "amber", "green", "teal", "blue", "violet", "pink"] as const;

export const paletteTokenNames = [
  "bg-default",
  "bg-inset",
  "bg-overlay",
  "bg-control",
  "bg-field",
  "bg-control-hover",
  "bg-control-pressed",
  "bg-selected",
  "bg-accent-subtle",
  "bg-scrim",
  "fg-default",
  "fg-secondary",
  "fg-muted",
  "fg-icon",
  "fg-subtle",
  "fg-placeholder",
  "fg-on-emphasis",
  "accent-emphasis",
  "accent-emphasis-hover",
  "accent-fg",
  "accent-muted",
  "success-fg",
  "warning-fg",
  "warning-muted",
  "danger-fg",
  "danger-emphasis",
  "danger-muted",
  "border-subtle",
  "border-field",
  "chart-neutral",
  "chart-trend",
  "chart-grid",
  "chart-bar",
  "chart-line-muted",
  "chart-line",
  "chart-warning",
  "chart-danger",
  "chart-critical",
  "chart-ramp-1",
  "chart-ramp-2",
  "chart-ramp-3",
  "chart-ramp-4",
  "chart-ramp-5",
  "chart-series-1",
  "chart-series-2",
  "chart-series-3",
  "chart-series-4",
  "chart-series-5",
  "hue-red-fg",
  "hue-red-muted",
  "hue-orange-fg",
  "hue-orange-muted",
  "hue-amber-fg",
  "hue-amber-muted",
  "hue-green-fg",
  "hue-green-muted",
  "hue-teal-fg",
  "hue-teal-muted",
  "hue-blue-fg",
  "hue-blue-muted",
  "hue-violet-fg",
  "hue-violet-muted",
  "hue-pink-fg",
  "hue-pink-muted",
  "elevation-raised-ring",
  "elevation-raised-shadow",
  "elevation-floating-ring",
  "elevation-floating-shadow",
  "elevation-popover-ring",
  "elevation-popover-shadow",
] as const;

export type Accent = (typeof accentIds)[number];

export type AccentTokenName =
  | "accent-emphasis-hover"
  | "accent-emphasis"
  | "accent-fg"
  | "accent-muted"
  | "bg-accent-subtle";

export type Hue = (typeof hues)[number];

export type Palette = (typeof paletteIds)[number];

export type PaletteTokenName = (typeof paletteTokenNames)[number];
