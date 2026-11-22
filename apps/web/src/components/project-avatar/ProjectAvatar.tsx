import { Avatar, type AvatarRootProps } from "@openperf/deft";
import { IconBox } from "@tabler/icons-react";

import type { ProjectSummary } from "@/libs/api";

import { projectTypeIcons } from "./constants";

interface ProjectAvatarProps extends Pick<AvatarRootProps, "size"> {
  project: Partial<Pick<ProjectSummary, "color" | "type">> & Pick<ProjectSummary, "id" | "name">;
}

export const ProjectAvatar = ({ project, size = "sm" }: ProjectAvatarProps) => {
  const Icon = project.type ? projectTypeIcons[project.type] : IconBox;

  return (
    <Avatar.Root aria-hidden={true} shape="square" size={size} tone={project.color}>
      <Icon />
    </Avatar.Root>
  );
};
