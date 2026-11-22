import { Avatar } from "@openperf/deft";

import { ProjectAvatar } from "@/components/project-avatar";
import type { ProjectSummary } from "@/libs/api";

interface ReleaseVersionProps {
  projects: (Partial<Pick<ProjectSummary, "type">> & Pick<ProjectSummary, "id" | "name">)[];
  version: string;
}

export const ReleaseVersion = ({ projects, version }: ReleaseVersionProps) => (
  <>
    <span className="truncate font-medium text-default">{version}</span>
    <Avatar.Group className="shrink-0">
      {projects.map((project) => (
        <ProjectAvatar key={project.id} project={project} />
      ))}
    </Avatar.Group>
  </>
);
