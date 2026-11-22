import { Trans, useLingui } from "@lingui/react/macro";
import { useNavigate } from "@tanstack/react-router";

import { DangerZone, DangerZoneItem } from "@/components/danger-zone";
import type { AlertRule } from "@/libs/api";

import { useAlertRuleDelete } from "../../hooks";

interface AlertRuleDangerZoneProps {
  rule: AlertRule;
}

export const AlertRuleDangerZone = ({ rule }: AlertRuleDangerZoneProps) => {
  const { t } = useLingui();
  const navigate = useNavigate();
  const remove = useAlertRuleDelete();
  const description = t`Its notification history is deleted too. This can't be undone.`;

  return (
    <DangerZone>
      <DangerZoneItem
        action={<Trans>Delete</Trans>}
        confirm={{ title: t`Delete ${rule.name}?`, description, confirmLabel: t`Delete` }}
        description={description}
        label={t`Delete alert`}
        onConfirm={(close) =>
          remove.mutate(rule.id, {
            onSuccess: () => {
              close();

              void navigate({
                from: "/$organizationSlug",
                to: "/$organizationSlug/settings/organization/alerts",
                replace: true,
                ignoreBlocker: true,
              });
            },
          })
        }
        pending={remove.isPending}
      />
    </DangerZone>
  );
};
