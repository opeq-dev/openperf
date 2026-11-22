import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Menu } from "@openperf/deft";
import { IconDots, IconPlayerPause, IconPlayerPlay, IconSend } from "@tabler/icons-react";

import type { AlertRule } from "@/libs/api";

import { useAlertRuleSendTest, useAlertRuleUpdate } from "../../hooks";
import { AlertMuteMenu } from "./AlertMuteMenu";

interface AlertRuleActionsProps {
  rule: AlertRule;
}

export const AlertRuleActions = ({ rule }: AlertRuleActionsProps) => {
  const { t } = useLingui();
  const update = useAlertRuleUpdate(rule.id);
  const sendTest = useAlertRuleSendTest();

  return (
    <>
      <AlertMuteMenu rule={rule} />
      <Menu.Root modal={false}>
        <Menu.Trigger render={<Button.Root aria-label={t`Alert actions`} shape="square" />}>
          <IconDots />
        </Menu.Trigger>
        <Menu.Content align="end">
          <Menu.Item disabled={sendTest.isPending} onClick={() => sendTest.mutate(rule.id)}>
            <IconSend />
            <Trans>Send test</Trans>
          </Menu.Item>
          <Menu.Item
            disabled={update.isPending}
            onClick={() => update.mutate({ enabled: !rule.enabled })}
          >
            {rule.enabled ? <IconPlayerPause /> : <IconPlayerPlay />}
            {rule.enabled ? <Trans>Disable</Trans> : <Trans>Enable</Trans>}
          </Menu.Item>
        </Menu.Content>
      </Menu.Root>
    </>
  );
};
