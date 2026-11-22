import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@openperf/deft";
import { IconPlus } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";

import { SettingsPage } from "../components";
import { OrganizationDangerZone, OrganizationDetailsSection } from "../widgets";

export const SettingsOrganizationPage = () => {
  const { t } = useLingui();

  return (
    <SettingsPage
      actions={
        <Button.Root render={<Link to="/organizations/new" />}>
          <IconPlus />
          <Trans>New organization</Trans>
        </Button.Root>
      }
      description={t`Name, logo and slug of the organization.`}
      title={t`General`}
    >
      <OrganizationDetailsSection />
      <OrganizationDangerZone />
    </SettingsPage>
  );
};
