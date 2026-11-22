import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@openperf/deft";
import { IconPlus } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";

import { useOrganizationRole } from "@/features/organizations/hooks";
import { formatNumber } from "@/libs/format";
import { useOrganization } from "@/providers/organization-provider";

import { SettingsPage } from "../components";
import { ProjectsSection } from "../widgets";

export const SettingsProjectsPage = () => {
  const { i18n, t } = useLingui();
  const { projects } = useOrganization();
  const role = useOrganizationRole();

  return (
    <SettingsPage
      actions={
        role.canManage && (
          <Button.Root
            render={
              <Link
                from="/$organizationSlug"
                to="/$organizationSlug/settings/organization/projects/new"
              />
            }
          >
            <IconPlus />
            <Trans>New project</Trans>
          </Button.Root>
        )
      }
      count={formatNumber(projects.length, i18n)}
      description={t`Projects and their DSNs.`}
      title={t`Projects`}
    >
      <ProjectsSection />
    </SettingsPage>
  );
};
