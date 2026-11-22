import { Trans, useLingui } from "@lingui/react/macro";
import { useNavigate } from "@tanstack/react-router";

import { DangerZone, DangerZoneItem } from "@/components/danger-zone";
import type { Webhook } from "@/libs/api";

import { useWebhookDelete } from "../../hooks";

interface WebhookDangerZoneProps {
  webhook: Webhook;
}

export const WebhookDangerZone = ({ webhook }: WebhookDangerZoneProps) => {
  const { t } = useLingui();
  const navigate = useNavigate();
  const remove = useWebhookDelete();

  return (
    <DangerZone>
      <DangerZoneItem
        action={<Trans>Delete</Trans>}
        confirm={{
          title: t`Delete this webhook?`,
          description: webhook.url,
          confirmLabel: t`Delete`,
        }}
        description={t`The endpoint stops getting events right away.`}
        label={t`Delete webhook`}
        onConfirm={(close) =>
          remove.mutate(webhook.id, {
            onSuccess: () => {
              close();
              void navigate({
                from: "/$organizationSlug",
                to: "/$organizationSlug/settings/organization/api",
                replace: true,
              });
            },
          })
        }
        pending={remove.isPending}
      />
    </DangerZone>
  );
};
