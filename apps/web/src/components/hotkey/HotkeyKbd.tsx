import { Kbd } from "@openperf/deft";
import { type AppHotkeyId, formatForDisplay } from "@tanstack/react-hotkeys";

import { appHotkeys } from "@/libs/hotkeys";

interface HotkeyKbdProps {
  id: AppHotkeyId;
}

export const HotkeyKbd = ({ id }: HotkeyKbdProps) => (
  <Kbd.Root aria-hidden={true}>{formatForDisplay(appHotkeys[id].defaultHotkey)}</Kbd.Root>
);
