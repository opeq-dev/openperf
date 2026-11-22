import type { McpServer } from "@modelcontextprotocol/server";
import { project } from "@openperf/server/postgres";
import { asc, eq } from "drizzle-orm";

import type { ToolDeps } from "../types";
import { runTool } from "./libs";

export const registerListProjectsTool = (server: McpServer, deps: ToolDeps) =>
  server.registerTool(
    "list_projects",
    {
      title: "List projects",
      description:
        "List the projects of the organization. Use the ids to narrow other tools to a project.",
      annotations: { readOnlyHint: true },
    },
    runTool({
      deps,
      name: "list_projects",
      handler: async () => ({
        data: await deps.database
          .select({
            id: project.id,
            name: project.name,
            slug: project.slug,
            type: project.type,
            framework: project.framework,
          })
          .from(project)
          .where(eq(project.organizationId, deps.principal.organizationId))
          .orderBy(asc(project.name)),
      }),
    }),
  );
