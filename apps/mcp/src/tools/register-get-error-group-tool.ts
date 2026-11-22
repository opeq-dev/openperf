import type { McpServer } from "@modelcontextprotocol/server";
import { findErrorGroup, readErrorFacts } from "@openperf/server/errors";
import { z } from "zod";

import type { ToolDeps } from "../types";
import { resolveToolProjectIds, runTool, TELEMETRY_NOTE } from "./libs";
import { errorGroupIdInputSchema } from "./schemas";

const inputSchema = z.object({
  id: errorGroupIdInputSchema,
});

export const registerGetErrorGroupTool = (server: McpServer, deps: ToolDeps) =>
  server.registerTool(
    "get_error_group",
    {
      title: "Get error group",
      description: `Get one error group with its totals, environments, services and the latest occurrence with its stack trace. ${TELEMETRY_NOTE}`,
      inputSchema,
      annotations: { readOnlyHint: true },
    },
    runTool({
      deps,
      name: "get_error_group",
      details: (input) => ({ id: input.id }),
      handler: async ({ id }: z.infer<typeof inputSchema>) => {
        const group = await findErrorGroup({
          database: deps.database,
          projectIds: await resolveToolProjectIds({ deps }),
          id,
        });

        return {
          ...group,
          ...(await readErrorFacts({
            context: deps.telemetry,
            projectId: group.projectId,
            fingerprint: group.fingerprint,
          })),
        };
      },
    }),
  );
