import { resolveProjectIds } from "@openperf/server/access";

import type { ToolDeps } from "../../types";
import { ToolError } from "./tool-error";

interface ResolveToolProjectIdsParams {
  deps: ToolDeps;
  projectIds?: readonly string[] | undefined;
}

export const resolveToolProjectIds = async ({ deps, projectIds }: ResolveToolProjectIdsParams) => {
  const resolved = await resolveProjectIds({
    database: deps.database,
    organizationId: deps.principal.organizationId,
    requestedProjectIds: projectIds,
  });

  if (!resolved) {
    throw new ToolError("One or more projects are outside this organization");
  }

  return resolved;
};
