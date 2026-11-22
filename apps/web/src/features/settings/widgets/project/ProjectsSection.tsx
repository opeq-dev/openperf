import { Trans, useLingui } from "@lingui/react/macro";
import { Badge, Dialog, Empty, List, Section } from "@openperf/deft";
import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { ProjectAvatar } from "@/components/project-avatar";
import { useOrganizationRole } from "@/features/organizations/hooks";
import {
  DemoProjectButton,
  DemoProjectDialog,
  type DemoProjectPayload,
} from "@/features/projects/widgets";
import { useOrganization } from "@/providers/organization-provider";

export const ProjectsSection = () => {
  const { t } = useLingui();
  const { organization, projects } = useOrganization();
  const role = useOrganizationRole();
  const [demoDialog] = useState(() => Dialog.createHandle<DemoProjectPayload>());

  return (
    <Section.Root>
      <List.Root>
        {projects.length > 0 ? (
          projects.map((project) => (
            <List.Item
              key={project.id}
              render={
                <Link
                  from="/$organizationSlug"
                  params={{ projectId: project.id }}
                  to="/$organizationSlug/settings/organization/projects/$projectId"
                />
              }
            >
              <List.Icon variant="tile">
                <ProjectAvatar project={project} size="lg" />
              </List.Icon>
              <List.Header>
                <List.Label className="flex items-center gap-1.5">
                  {project.name}
                  {project.demo && (
                    <Badge.Root>
                      <Trans>Demo</Trans>
                    </Badge.Root>
                  )}
                </List.Label>
              </List.Header>
              <List.Chevron />
            </List.Item>
          ))
        ) : (
          <List.Empty>
            <Empty.Title>{t`No projects yet`}</Empty.Title>
            <Empty.Description>
              {role.canManage
                ? t`Create your first project to start collecting telemetry.`
                : t`An owner or admin can create a project for this organization.`}
            </Empty.Description>
            {role.canManage && (
              <Empty.Actions>
                <DemoProjectButton
                  dialog={demoDialog}
                  organizationSlug={organization.slug}
                  variant="primary"
                />
              </Empty.Actions>
            )}
          </List.Empty>
        )}
      </List.Root>
      <DemoProjectDialog handle={demoDialog} />
    </Section.Root>
  );
};
