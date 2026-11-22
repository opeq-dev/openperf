import { useLingui } from "@lingui/react/macro";
import { Tooltip } from "@openperf/deft";
import type { AppHotkeyId } from "@tanstack/react-hotkeys";
import type { ReactElement, ReactNode } from "react";

import { hotkeyLabels } from "@/libs/hotkeys";

import { HotkeyKbd } from "./HotkeyKbd";

interface HotkeyTooltipProps {
  children?: ReactNode;
  id: AppHotkeyId;
  render: ReactElement;
}

export const HotkeyTooltip = ({ children, id, render }: HotkeyTooltipProps) => {
  const { i18n } = useLingui();

  return (
    <Tooltip.Root>
      <Tooltip.Trigger render={render}>{children}</Tooltip.Trigger>
      <Tooltip.Content className="flex items-center gap-2" side="top">
        {i18n._(hotkeyLabels[id])}
        <HotkeyKbd id={id} />
      </Tooltip.Content>
    </Tooltip.Root>
  );
};
