import { Kbd } from "@openperf/deft";
import { type AppHotkeyId, useFormatForDisplay } from "@tanstack/react-hotkeys";

import { appHotkeys } from "@/libs/hotkeys";

interface HotkeyKbdProps {
  id: AppHotkeyId;
}

export const HotkeyKbd = ({ id }: HotkeyKbdProps) => {
  const formatForDisplay = useFormatForDisplay();

  return <Kbd.Root aria-hidden={true}>{formatForDisplay(appHotkeys[id].defaultHotkey)}</Kbd.Root>;
};
