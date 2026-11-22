import { Trans, useLingui } from "@lingui/react/macro";
import { Badge, Button, Dialog, List } from "@openperf/deft";
import { IconKey } from "@tabler/icons-react";

import { Timestamp } from "@/components/timestamp";
import { AuditLogLink } from "@/features/audit-log/components";
import { useNow } from "@/hooks";
import type { ApiTokenSummary } from "@/libs/api";

import type { ApiTokenRevocation } from "../../hooks";

interface ApiTokenListItemProps {
  canManage: boolean;
  isOwner: boolean;
  revocation: ApiTokenRevocation;
  token: ApiTokenSummary;
}

export const ApiTokenListItem = ({
  token,
  canManage,
  isOwner,
  revocation,
}: ApiTokenListItemProps) => {
  const { t } = useLingui();
  const now = useNow();
  const expired = token.expiresAt !== null && Date.parse(token.expiresAt) <= now;

  return (
    <List.Item>
      <List.Icon variant="tile">
        <IconKey />
      </List.Icon>
      <List.Header>
        <List.Label className="flex items-center gap-1.5">
          {token.name}
          <Badge.Root className="font-mono font-medium">{token.start}…</Badge.Root>
          {token.scope === "read" && (
            <Badge.Root>
              <Trans>Read only</Trans>
            </Badge.Root>
          )}
          {expired && (
            <Badge.Root tone="danger">
              <Trans>Expired</Trans>
            </Badge.Root>
          )}
        </List.Label>
        <List.Description>
          {token.createdBy && `${token.createdBy.name} · `}
          {token.lastUsedAt ? (
            <Trans>
              Used <Timestamp date={token.lastUsedAt} display="relative" />
            </Trans>
          ) : (
            t`Never used`
          )}
          {token.expiresAt && !expired && (
            <>
              {" · "}
              <Trans>
                Expires <Timestamp date={token.expiresAt} display="relative" />
              </Trans>
            </>
          )}
        </List.Description>
      </List.Header>
      {canManage && (
        <List.Actions>
          {isOwner && <AuditLogLink actorId={token.id} />}
          <Dialog.Trigger
            handle={revocation.handle}
            payload={revocation.getPayload(token)}
            render={<Button.Root size="sm" variant="field" />}
          >
            <Trans>Revoke</Trans>
          </Dialog.Trigger>
        </List.Actions>
      )}
    </List.Item>
  );
};
