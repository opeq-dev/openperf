import { hues } from "@openperf/deft";

import type { ColorToken } from "./types";

export const SURFACE_TOKENS: ColorToken[] = [
  { name: "bg-default", utility: "bg-default", usage: "Page and content area." },
  {
    name: "bg-inset",
    utility: "bg-inset",
    usage: "Sidebar and side panels. Set apart by tone, never by a border.",
  },
  {
    name: "bg-overlay",
    utility: "bg-overlay",
    usage: "Floating surfaces: menus, popovers, tooltips, the action bar.",
  },
  {
    name: "bg-control",
    utility: "bg-control",
    usage: "Resting fill of buttons, inputs and chips.",
  },
  {
    name: "bg-control-hover",
    utility: "bg-control-hover",
    usage: "Hover on rows, nav items and ghost buttons; expanded rows, selected tiles.",
  },
  {
    name: "bg-control-pressed",
    utility: "bg-control-pressed",
    usage: "Hover over a filled control.",
  },
  { name: "bg-selected", utility: "bg-selected", usage: "Current nav item, selected tree row." },
  {
    name: "bg-accent-subtle",
    utility: "bg-accent-subtle",
    usage: "Rows selected with a checkbox.",
  },
  {
    name: "fg-default",
    utility: "bg-inverse",
    usage:
      "Inverted fills: pressed chips, inverse avatars, the range marker, the dark switch track.",
  },
  {
    name: "bg-scrim",
    utility: "bg-scrim",
    usage: "Backdrop behind dialogs, drawers and the mobile sidebar.",
  },
];

export const TEXT_TOKENS: ColorToken[] = [
  {
    name: "fg-default",
    utility: "text-default",
    usage: "Primary text, names, numbers.",
    contrastOn: "bg-default",
  },
  {
    name: "fg-secondary",
    utility: "text-secondary",
    usage: "Button and nav labels, project names.",
    contrastOn: "bg-default",
  },
  {
    name: "fg-muted",
    utility: "text-muted",
    usage: "Messages in rows, meta text, list toolbar.",
    contrastOn: "bg-default",
  },
  {
    name: "fg-icon",
    utility: "text-icon",
    usage: "Icons at rest, last-seen times.",
    contrastOn: "bg-default",
  },
  {
    name: "fg-subtle",
    utility: "text-subtle",
    usage: "Captions, table headers, kbd hints. Below 4.5:1: never for text that must be read.",
    contrastOn: "bg-default",
  },
  {
    name: "fg-placeholder",
    utility: "text-placeholder",
    usage: "Input placeholders.",
    contrastOn: "bg-control",
  },
  {
    name: "fg-on-emphasis",
    utility: "text-on-accent",
    usage: "Text and icons on the accent fill.",
    contrastOn: "accent-emphasis",
  },
  {
    name: "bg-default",
    utility: "text-on-inverse",
    usage: "Text and icons on the inverse fill.",
    contrastOn: "fg-default",
  },
];

export const ACCENT_TOKENS: ColorToken[] = [
  {
    name: "accent-emphasis",
    utility: "bg-accent",
    usage: "Cobalt, the only brand hue: logo, primary button, checkboxes, focus ring.",
  },
  {
    name: "accent-emphasis-hover",
    utility: "bg-accent-hover",
    usage: "Primary button hover.",
  },
  {
    name: "accent-fg",
    utility: "text-accent",
    usage: "Accent text: links, the New badge, active filter values.",
    contrastOn: "accent-muted",
  },
  {
    name: "accent-muted",
    utility: "bg-accent-muted",
    usage: "New badge and active filter backgrounds.",
  },
];

export const STATE_TOKENS: ColorToken[] = [
  {
    name: "success-fg",
    utility: "text-success",
    usage: "Resolved status.",
    contrastOn: "bg-default",
  },
  {
    name: "warning-fg",
    utility: "text-warning",
    usage: "Unresolved status, worse deltas, warning badges.",
    contrastOn: "warning-muted",
  },
  { name: "warning-muted", utility: "bg-warning-muted", usage: "Warning badge background." },
  {
    name: "danger-fg",
    utility: "text-danger",
    usage: "Regressed status, error level, alert dot.",
    contrastOn: "bg-default",
  },
  {
    name: "danger-emphasis",
    utility: "text-danger-emphasis",
    usage: "Danger badge and callout titles, fatal level.",
    contrastOn: "danger-muted",
  },
  {
    name: "danger-muted",
    utility: "bg-danger-muted",
    usage: "Danger badge, callout, highlighted code line.",
  },
  {
    name: "border-subtle",
    utility: "border-subtle",
    usage: "Hairline dividers. Floating surfaces draw their hairline inside the elevation shadow.",
  },
];

export const CHART_TOKENS: ColorToken[] = [
  {
    name: "chart-line",
    utility: "stroke-chart-line",
    usage: "The story series. Its last 20% is drawn in accent-emphasis.",
  },
  {
    name: "chart-line-muted",
    utility: "stroke-chart-line-muted",
    usage: "Secondary series (p99), share bars, root span.",
  },
  {
    name: "chart-trend",
    utility: "stroke-chart-trend",
    usage: "Row sparklines and the quiet series (p50). Trends stay grey.",
  },
  {
    name: "chart-bar",
    utility: "fill-chart-bar",
    usage: "Neutral columns and bars, child spans, the good part of a distribution.",
  },
  {
    name: "chart-neutral",
    utility: "fill-chart-neutral",
    usage: "Light end of the part-to-whole ramp (Other).",
  },
  {
    name: "chart-grid",
    utility: "stroke-chart-grid",
    usage: "Gridlines, 1px solid, and the tracks of range and share bars.",
  },
  {
    name: "chart-warning",
    utility: "fill-chart-warning",
    usage: "Warn columns, the fair part of a distribution.",
  },
  {
    name: "chart-danger",
    utility: "fill-chart-danger",
    usage: "Error columns, failing spans, the poor part of a distribution.",
  },
  {
    name: "chart-critical",
    utility: "fill-chart-critical",
    usage: "Fatal columns, always on top of the stack.",
  },
  ...([1, 2, 3, 4, 5] as const).map((slot) => ({
    name: `chart-ramp-${slot}` as const,
    utility: `bg-chart-ramp-${slot}`,
    usage: "Ordered periods, such as releases, from light (oldest) to dark (newest).",
  })),
  ...([1, 2, 3, 4, 5] as const).map((slot) => ({
    name: `chart-series-${slot}` as const,
    utility: `fill-chart-series-${slot}`,
    usage: "Unordered series that must stay apart, such as the bands of a stacked area, in order.",
  })),
];

export const HUE_TOKENS: ColorToken[] = hues.flatMap((hue) => [
  {
    name: `hue-${hue}-fg` as const,
    utility: `text-hue-${hue}`,
    usage: "Icon or glyph of an entity tagged with this hue.",
    contrastOn: `hue-${hue}-muted` as const,
  },
  {
    name: `hue-${hue}-muted` as const,
    utility: `bg-hue-${hue}`,
    usage: "Tile behind the glyph.",
  },
]);
