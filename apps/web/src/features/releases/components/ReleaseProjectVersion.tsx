import { ProjectAvatar } from "@/components/project-avatar";
import type { ProjectSummary } from "@/libs/api";

interface ReleaseProjectVersionProps {
  previousVersion: null | string;
  project: Partial<Pick<ProjectSummary, "type">> & Pick<ProjectSummary, "id" | "name">;
  version: string;
}

export const ReleaseProjectVersion = ({
  project,
  version,
  previousVersion,
}: ReleaseProjectVersionProps) => (
  <>
    <ProjectAvatar project={project} />
    <span className="truncate">
      <span className="font-medium text-default">{project.name}</span>{" "}
      <span className="text-muted">
        {previousVersion && `${previousVersion} → `}
        <span className="text-secondary">{version}</span>
      </span>
    </span>
  </>
);
