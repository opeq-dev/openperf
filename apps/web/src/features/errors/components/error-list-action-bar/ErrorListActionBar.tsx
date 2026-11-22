import { useLingui } from "@lingui/react/macro";
import { ActionBar, Button, Dialog, Menu } from "@openperf/deft";
import { IconDots } from "@tabler/icons-react";

import type { ErrorTriage } from "../../hooks";

interface ErrorListActionBarProps {
  triage: ErrorTriage;
}

export const ErrorListActionBar = ({ triage }: ErrorListActionBarProps) => {
  const { t } = useLingui();

  return (
    <ActionBar count={triage.count} onClear={triage.clear}>
      {triage.action && (
        <Button.Root
          disabled={triage.pending}
          onClick={() => triage.action && triage.runSelected(triage.action)}
          shape="pill"
          size="sm"
          variant="primary"
        >
          {triage.action.icon && <triage.action.icon />}
          {triage.action.label}
        </Button.Root>
      )}
      {triage.menu.length > 0 && (
        <Menu.Root>
          <Menu.Trigger
            disabled={triage.pending}
            render={
              <Button.Root aria-label={t`More actions`} shape="square" size="sm" variant="ghost" />
            }
          >
            <IconDots />
          </Menu.Trigger>
          <Menu.Content side="top">
            {triage.menu.map((action) => (
              <Menu.Item
                key={action.id}
                onClick={action.confirm ? undefined : () => triage.runSelected(action)}
                render={
                  action.confirm ? (
                    <Dialog.Trigger
                      handle={triage.confirmHandle}
                      nativeButton={false}
                      payload={{ ...action.confirm, onConfirm: () => triage.runSelected(action) }}
                    />
                  ) : undefined
                }
                size="sm"
              >
                {action.icon && <action.icon />}
                {action.label}
              </Menu.Item>
            ))}
          </Menu.Content>
        </Menu.Root>
      )}
    </ActionBar>
  );
};
