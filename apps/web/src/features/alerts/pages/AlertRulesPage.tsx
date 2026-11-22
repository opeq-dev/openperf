import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@openperf/deft";
import { IconPlus } from "@tabler/icons-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { useOrganizationRole } from "@/features/organizations/hooks";
import { SettingsPage } from "@/features/settings/components";
import { alertRuleFindAllOptions } from "@/libs/api";
import { formatNumber } from "@/libs/format";

import { AlertRulesSection } from "../widgets";

export const AlertRulesPage = () => {
  const { i18n, t } = useLingui();
  const role = useOrganizationRole();
  const rules = useSuspenseQuery(alertRuleFindAllOptions());

  return (
    <SettingsPage
      actions={
        role.canManage && (
          <Button.Root
            render={
              <Link
                from="/$organizationSlug"
                to="/$organizationSlug/settings/organization/alerts/new"
              />
            }
          >
            <IconPlus />
            <Trans>New alert</Trans>
          </Button.Root>
        )
      }
      count={formatNumber(rules.data.length, i18n)}
      description={t`Rules that notify you about errors and slow transactions.`}
      title={t`Alerts`}
    >
      <AlertRulesSection />
    </SettingsPage>
  );
};
