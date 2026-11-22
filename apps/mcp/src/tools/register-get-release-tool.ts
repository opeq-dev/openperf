import type { McpServer } from "@modelcontextprotocol/server";
import {
  findRelease,
  listReleaseNewIssues,
  listReleaseProjects,
  readReleaseHealth,
} from "@openperf/server/releases";
import { z } from "zod";

import type { ToolDeps } from "../types";
import { runTool, TELEMETRY_NOTE, ToolError } from "./libs";
import { environmentInputSchema } from "./schemas";

const inputSchema = z.object({
  id: z.string().min(1).describe("Release id from list_releases."),
  environment: environmentInputSchema,
});

export const registerGetReleaseTool = (server: McpServer, deps: ToolDeps) =>
  server.registerTool(
    "get_release",
    {
      title: "Get release",
      description: `Get one release with its health compared to the previous release and the error groups it introduced. ${TELEMETRY_NOTE}`,
      inputSchema,
      annotations: { readOnlyHint: true },
    },
    runTool({
      deps,
      name: "get_release",
      details: (input) => ({ id: input.id, environment: input.environment }),
      handler: async (input: z.infer<typeof inputSchema>) => {
        const release = await findRelease({
          database: deps.database,
          organizationId: deps.principal.organizationId,
          id: input.id,
        });

        if (!release) {
          throw new ToolError("Release not found");
        }

        const components = await listReleaseProjects({
          database: deps.database,
          releaseIds: [release.id],
        });

        const [health, newIssues] = await Promise.all([
          readReleaseHealth({
            context: deps.telemetry,
            database: deps.database,
            components,
            environment: input.environment,
          }),
          listReleaseNewIssues({
            context: deps.telemetry,
            components,
            environment: input.environment,
            limit: 10,
            offset: 0,
          }),
        ]);

        return {
          id: release.id,
          version: release.version,
          createdAt: release.createdAt.toISOString(),
          health,
          newIssues,
        };
      },
    }),
  );
