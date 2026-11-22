import { Trans, useLingui } from "@lingui/react/macro";
import { DialogConfirm, Empty, List, Section } from "@openperf/deft";
import { useSuspenseQuery } from "@tanstack/react-query";

import { useOrganizationRole } from "@/features/organizations/hooks";
import { apiTokenFindAllOptions } from "@/libs/api";
import { formatNumber } from "@/libs/format";

import { useApiTokenRevocation } from "../../hooks";
import { ApiTokenListItem } from "./ApiTokenListItem";
import { CreateApiTokenDialog } from "./CreateApiTokenDialog";

export const ApiTokensSection = () => {
  const { i18n, t } = useLingui();
  const role = useOrganizationRole();
  const tokens = useSuspenseQuery(apiTokenFindAllOptions());
  const revocation = useApiTokenRevocation();

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`API tokens`}</Section.Title>
        {tokens.data.length > 0 && (
          <Section.Meta>{formatNumber(tokens.data.length, i18n)}</Section.Meta>
        )}
        {role.canManage && (
          <Section.Actions>
            <CreateApiTokenDialog />
          </Section.Actions>
        )}
      </Section.Header>
      <List.Root>
        {tokens.data.length === 0 ? (
          <List.Empty>
            <Empty.Title>
              <Trans>No API tokens yet</Trans>
            </Empty.Title>
          </List.Empty>
        ) : (
          tokens.data.map((token) => (
            <ApiTokenListItem
              canManage={role.canManage}
              isOwner={role.isOwner}
              key={token.id}
              revocation={revocation}
              token={token}
            />
          ))
        )}
      </List.Root>
      <DialogConfirm handle={revocation.handle} pending={revocation.pending} />
    </Section.Root>
  );
};
