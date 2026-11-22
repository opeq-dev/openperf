import { type AppHotkeyId, useHotkey } from "@tanstack/react-hotkeys";

import { appHotkeys, isOverlayEvent } from "@/libs/hotkeys";

export interface UseAppHotkeyParams {
  enabled?: boolean;
  id: AppHotkeyId;
  onTrigger: () => void;
}

export const useAppHotkey = ({ enabled, id, onTrigger }: UseAppHotkeyParams) => {
  useHotkey(
    appHotkeys[id],
    (event) => {
      if (!isOverlayEvent(event)) {
        onTrigger();
      }
    },
    { enabled },
  );
};
