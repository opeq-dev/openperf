import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Menu } from "@openperf/deft";
import { IconSettings } from "@tabler/icons-react";
import type { RefObject } from "react";

import { formatDuration, formatNumber } from "@/libs/format";

import { PLAYBACK_SPEEDS } from "../constants";

interface ReplaySettingsMenuProps {
  container: RefObject<HTMLElement | null>;
  disabled: boolean;
  inactiveMs: number;
  onSkipInactiveChange: (skipInactive: boolean) => void;
  onSpeedChange: (speed: number) => void;
  skipInactive: boolean;
  speed: number;
}

export const ReplaySettingsMenu = ({
  container,
  disabled,
  inactiveMs,
  onSkipInactiveChange,
  onSpeedChange,
  skipInactive,
  speed,
}: ReplaySettingsMenuProps) => {
  const { i18n, t } = useLingui();

  return (
    <Menu.Root>
      <Menu.Trigger
        render={
          <Button.Root
            aria-label={t`Playback settings`}
            disabled={disabled}
            size="sm"
            variant="ghost"
          />
        }
      >
        <IconSettings />
        <span className="tabular-nums">{formatNumber(speed, i18n)}×</span>
      </Menu.Trigger>
      <Menu.Content align="end" className="w-60" container={container} side="top">
        <Menu.Group>
          <Menu.GroupLabel>
            <Trans>Speed</Trans>
          </Menu.GroupLabel>
          <Menu.RadioGroup onValueChange={onSpeedChange} value={speed}>
            {PLAYBACK_SPEEDS.map((item) => (
              <Menu.RadioItem key={item} value={item}>
                {formatNumber(item, i18n)}×
              </Menu.RadioItem>
            ))}
          </Menu.RadioGroup>
        </Menu.Group>
        <Menu.Separator />
        <Menu.CheckboxItem
          checked={skipInactive}
          description={
            inactiveMs > 0
              ? t`${formatDuration(inactiveMs, i18n)} without activity`
              : t`No idle periods in this replay`
          }
          disabled={inactiveMs === 0}
          onCheckedChange={onSkipInactiveChange}
        >
          <Trans>Skip inactivity</Trans>
        </Menu.CheckboxItem>
      </Menu.Content>
    </Menu.Root>
  );
};
