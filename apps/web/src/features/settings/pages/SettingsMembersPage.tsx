import { useLingui } from "@lingui/react/macro";
import { useSuspenseQuery } from "@tanstack/react-query";

import { useOrganizationRole } from "@/features/organizations/hooks";
import { formatNumber } from "@/libs/format";
import { useOrganization } from "@/providers/organization-provider";

import { membersQueryOptions } from "../api";
import { SettingsPage } from "../components";
import { InvitationsSection, InviteMemberDialog, MembersSection } from "../widgets";

export const SettingsMembersPage = () => {
  const { i18n, t } = useLingui();
  const { organization } = useOrganization();
  const members = useSuspenseQuery(membersQueryOptions(organization.id));
  const role = useOrganizationRole();

  return (
    <SettingsPage
      actions={role.canManage && <InviteMemberDialog isOwner={role.isOwner} />}
      count={formatNumber(members.data.length, i18n)}
      description={t`People with access to this organization.`}
      title={t`Members`}
    >
      <MembersSection />
      <InvitationsSection />
    </SettingsPage>
  );
};
