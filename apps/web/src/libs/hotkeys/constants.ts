import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { type AppHotkeyId, defineAppHotkeys } from "@tanstack/react-hotkeys";

export const appHotkeys = defineAppHotkeys({
  "general.help": { hotkey: "?" },
  "detail.back": { hotkey: "U" },
  "detail.copyLink": { hotkey: "Shift+C" },
  "error.status": { hotkey: "R", scope: "error" },
  "error.archive": { hotkey: "A", scope: "error" },
  "error.ignore": { hotkey: "Shift+I", scope: "error" },
  "error.older": { hotkey: "J", scope: "error" },
  "error.newer": { hotkey: "K", scope: "error" },
  "error.latest": { hotkey: "L", scope: "error" },
  "trace.nextSpan": { hotkey: "J", scope: "trace" },
  "trace.previousSpan": { hotkey: "K", scope: "trace" },
  "trace.clearSpan": {
    hotkey: "Escape",
    scope: "trace",
    options: { ignoreInputs: true, preventDefault: false, stopPropagation: false },
  },
});

declare module "@tanstack/react-hotkeys" {
  interface Register {
    appHotkeys: typeof appHotkeys;
  }
}

export const hotkeyLabels: Record<AppHotkeyId, MessageDescriptor> = {
  "general.help": msg`Show keyboard shortcuts`,
  "detail.back": msg`Back to list`,
  "detail.copyLink": msg`Copy link`,
  "error.status": msg`Resolve or reopen`,
  "error.archive": msg`Archive`,
  "error.ignore": msg`Ignore`,
  "error.older": msg`Older occurrence`,
  "error.newer": msg`Newer occurrence`,
  "error.latest": msg`Latest occurrence`,
  "trace.nextSpan": msg`Next span`,
  "trace.previousSpan": msg`Previous span`,
  "trace.clearSpan": msg`Clear span selection`,
};

export const hotkeyGroups: readonly { ids: readonly AppHotkeyId[]; label: MessageDescriptor }[] = [
  { label: msg`General`, ids: ["general.help"] },
  { label: msg`Detail pages`, ids: ["detail.back", "detail.copyLink"] },
  {
    label: msg`Errors`,
    ids: [
      "error.status",
      "error.archive",
      "error.ignore",
      "error.older",
      "error.newer",
      "error.latest",
    ],
  },
  { label: msg`Traces`, ids: ["trace.nextSpan", "trace.previousSpan", "trace.clearSpan"] },
];
