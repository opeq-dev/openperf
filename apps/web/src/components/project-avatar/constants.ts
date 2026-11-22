import { IconServer, IconWorld, type TablerIcon } from "@tabler/icons-react";

import type { ProjectType } from "@/libs/api";

export const projectTypeIcons: Record<ProjectType, TablerIcon> = {
  bun: IconServer,
  js: IconWorld,
  node: IconServer,
};
