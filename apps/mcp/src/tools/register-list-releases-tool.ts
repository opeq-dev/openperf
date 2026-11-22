import type { McpServer } from "@modelcontextprotocol/server";
import { listReleases } from "@openperf/server/releases";
import { z } from "zod";

import type { ToolDeps } from "../types";
import { resolveToolProjectIds, runTool, TELEMETRY_NOTE, toQueryWindow } from "./libs";
import {
  environmentInputSchema,
  limitInputSchema,
  offsetInputSchema,
  projectIdsInputSchema,
  windowInputSchema,
} from "./schemas";

const inputSchema = z.object({
  projectIds: projectIdsInputSchema,
  ...windowInputSchema,
  version: z.string().max(200).optional().describe("Text to look for in the version."),
  environment: environmentInputSchema,
  limit: limitInputSchema(100, 25),
  offset: offsetInputSchema,
});

export const registerListReleasesTool = (server: McpServer, deps: ToolDeps) =>
  server.registerTool(
    "list_releases",
    {
      title: "List releases",
      description: `List releases created in a time range, newest first. Use get_release for health and new issues. ${TELEMETRY_NOTE}`,
      inputSchema,
      annotations: { readOnlyHint: true },
    },
    runTool({
      deps,
      name: "list_releases",
      details: (input) => ({
        projectIds: input.projectIds,
        from: input.from,
        to: input.to,
        environment: input.environment,
      }),
      handler: async (input: z.infer<typeof inputSchema>) => {
        const page = await listReleases({
          database: deps.database,
          organizationId: deps.principal.organizationId,
          filter: {
            ...toQueryWindow(input),
            projectIds: input.projectIds?.length
              ? await resolveToolProjectIds({ deps, projectIds: input.projectIds })
              : undefined,
            version: input.version,
            environment: input.environment,
            limit: input.limit,
            offset: input.offset,
          },
        });

        return {
          data: page.rows.map((row) => ({
            id: row.id,
            version: row.version,
            createdAt: row.createdAt.toISOString(),
          })),
          total: page.total,
        };
      },
    }),
  );
