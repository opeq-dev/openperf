import type { McpServer } from "@modelcontextprotocol/server";
import { errorGroupSorts, listErrorGroups } from "@openperf/server/errors";
import { errorLevelSchema, platformSchema } from "@openperf/server/otlp";
import { findReleaseRefs } from "@openperf/server/releases";
import { errorGroupStatusSchema } from "@openperf/shared";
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
  message: z.string().max(500).optional().describe("Text to look for in the error message."),
  environment: environmentInputSchema,
  release: z.array(z.string().min(1)).max(20).optional().describe("Release versions."),
  status: z.array(errorGroupStatusSchema).optional().describe("Error group statuses."),
  level: z.array(errorLevelSchema).optional(),
  platform: z.array(platformSchema).optional(),
  sort: z.enum(errorGroupSorts).default("lastSeen"),
  limit: limitInputSchema(100, 25),
  offset: offsetInputSchema,
});

export const registerListErrorGroupsTool = (server: McpServer, deps: ToolDeps) =>
  server.registerTool(
    "list_error_groups",
    {
      title: "List error groups",
      description: `List error groups seen in a time range, with counts, affected users and status. Use get_error_group for the stack trace. ${TELEMETRY_NOTE}`,
      inputSchema,
      annotations: { readOnlyHint: true },
    },
    runTool({
      deps,
      name: "list_error_groups",
      details: (input) => ({
        projectIds: input.projectIds,
        from: input.from,
        to: input.to,
        environment: input.environment,
        release: input.release,
        status: input.status,
      }),
      handler: async (input: z.infer<typeof inputSchema>) => {
        const projectIds = await resolveToolProjectIds({ deps, projectIds: input.projectIds });

        return listErrorGroups({
          context: deps.telemetry,
          projectIds,
          filter: {
            ...toQueryWindow(input),
            message: input.message,
            environment: input.environment,
            status: input.status,
            level: input.level,
            platform: input.platform,
            sort: input.sort,
            limit: input.limit,
            offset: input.offset,
            release: await findReleaseRefs({
              database: deps.database,
              projectIds,
              versions: input.release,
            }),
          },
        });
      },
    }),
  );
