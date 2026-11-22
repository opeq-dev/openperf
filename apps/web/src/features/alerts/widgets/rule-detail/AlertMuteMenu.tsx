import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Menu } from "@openperf/deft";
import { IconBellOff, IconBellRinging, IconChevronDown } from "@tabler/icons-react";

import type { AlertRule } from "@/libs/api";

import { useAlertRuleUpdate } from "../../hooks";
import { getAlertRuleStatus, getMuteUntil } from "../../libs";

const muteOptions = [
  { minutes: 60, label: msg`For 1 hour` },
  { minutes: 480, label: msg`For 8 hours` },
  { minutes: 1440, label: msg`For 24 hours` },
] as const;

interface AlertMuteMenuProps {
  rule: AlertRule;
}

export const AlertMuteMenu = ({ rule }: AlertMuteMenuProps) => {
  const { i18n } = useLingui();
  const update = useAlertRuleUpdate(rule.id);
  const muted = getAlertRuleStatus({ rule }) === "muted";

  return (
    <Menu.Root modal={false}>
      <Menu.Trigger render={<Button.Root disabled={!rule.enabled} loading={update.isPending} />}>
        <IconBellOff />
        {muted ? <Trans>Muted</Trans> : <Trans>Mute</Trans>}
        <IconChevronDown />
      </Menu.Trigger>
      <Menu.Content align="end">
        {muteOptions.map((option) => (
          <Menu.Item
            key={option.minutes}
            onClick={() => update.mutate({ mutedUntil: getMuteUntil({ minutes: option.minutes }) })}
          >
            <IconBellOff />
            {i18n._(option.label)}
          </Menu.Item>
        ))}
        {muted && (
          <>
            <Menu.Separator />
            <Menu.Item onClick={() => update.mutate({ mutedUntil: null })}>
              <IconBellRinging />
              <Trans>Unmute</Trans>
            </Menu.Item>
          </>
        )}
      </Menu.Content>
    </Menu.Root>
  );
};
