import { Trans, useLingui } from "@lingui/react/macro";
import { useParams } from "@tanstack/react-router";

import { useOrganizationRole } from "@/features/organizations/hooks";
import { formatProjectKind } from "@/features/projects/libs";
import { useOrganization } from "@/providers/organization-provider";

import { SettingsNotFound, SettingsPage } from "../components";
import {
  ProjectConnectionSection,
  ProjectDangerZone,
  ProjectGeneralSection,
  ProjectInboundFiltersSection,
  ProjectSetupSection,
} from "../widgets";

export const SettingsProjectPage = () => {
  const { i18n, t } = useLingui();
  const { projectId } = useParams({
    from: "/$organizationSlug/settings/organization/projects/$projectId",
  });
  const { projects } = useOrganization();
  const role = useOrganizationRole();
  const project = projects.find((item) => item.id === projectId);

  if (!project) {
    return (
      <SettingsNotFound>
        <Trans>Project not found in this organization</Trans>
      </SettingsNotFound>
    );
  }

  return (
    <SettingsPage
      description={formatProjectKind({ project, i18n })}
      parent={{ label: t`Projects`, to: "/$organizationSlug/settings/organization/projects" }}
      title={project.name}
    >
      <ProjectGeneralSection key={project.id} project={project} />
      {!project.demo && <ProjectConnectionSection project={project} />}
      {!project.demo && <ProjectSetupSection project={project} />}
      {!project.demo && <ProjectInboundFiltersSection project={project} />}
      {role.canManage && <ProjectDangerZone project={project} />}
    </SettingsPage>
  );
};
