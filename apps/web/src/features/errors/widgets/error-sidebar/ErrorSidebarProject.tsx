import { useLingui } from "@lingui/react/macro";
import { Property } from "@openperf/deft";
import { Link } from "@tanstack/react-router";

import { PlatformIcon } from "@/components/platform-icon";
import { ProjectAvatar } from "@/components/project-avatar";
import type { ErrorGroupDetail } from "@/libs/api";
import { platformLabels } from "@/libs/vocabulary";
import { useOrganization } from "@/providers/organization-provider";

interface ErrorSidebarProjectProps {
  error: Pick<ErrorGroupDetail, "platform" | "projectId">;
}

export const ErrorSidebarProject = ({ error }: ErrorSidebarProjectProps) => {
  const { t } = useLingui();
  const project = useOrganization().projects.find((item) => item.id === error.projectId);

  return (
    <Property.Section heading={t`Project`}>
      {project && (
        <Property.Link
          icon={<ProjectAvatar project={project} />}
          render={
            <Link
              from="/$organizationSlug"
              search={{ projectIds: [project.id] }}
              to="/$organizationSlug/errors"
            />
          }
        >
          {project.name}
        </Property.Link>
      )}
      <Property.Root icon={<PlatformIcon platform={error.platform} />}>
        {platformLabels[error.platform]}
      </Property.Root>
    </Property.Section>
  );
};
