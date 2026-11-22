import { Trans, useLingui } from "@lingui/react/macro";

import { useOrganizationRole } from "@/features/organizations/hooks";
import { SettingsNotFound, SettingsPage } from "@/features/settings/components";

import { AlertRuleCreator } from "../widgets";

export const AlertRuleNewPage = () => {
  const { t } = useLingui();
  const role = useOrganizationRole();

  if (!role.canManage) {
    return (
      <SettingsNotFound>
        <Trans>Only owners and admins can create alerts</Trans>
      </SettingsNotFound>
    );
  }

  return (
    <SettingsPage
      parent={{ label: t`Alerts`, to: "/$organizationSlug/settings/organization/alerts" }}
      title={t`New alert`}
    >
      <AlertRuleCreator />
    </SettingsPage>
  );
};
