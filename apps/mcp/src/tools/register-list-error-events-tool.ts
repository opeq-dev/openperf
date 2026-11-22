import type { McpServer } from "@modelcontextprotocol/server";
import { findErrorGroup, listErrorEvents } from "@openperf/server/errors";
import { z } from "zod";

import type { ToolDeps } from "../types";
import { resolveToolProjectIds, runTool, TELEMETRY_NOTE } from "./libs";
import { cursorInputSchema, errorGroupIdInputSchema, limitInputSchema } from "./schemas";

const inputSchema = z.object({
  id: errorGroupIdInputSchema,
  cursor: cursorInputSchema,
  limit: limitInputSchema(50, 10),
});

export const registerListErrorEventsTool = (server: McpServer, deps: ToolDeps) =>
  server.registerTool(
    "list_error_events",
    {
      title: "List error events",
      description: `List the individual occurrences of an error group, newest first, with stack traces, tags and trace ids. ${TELEMETRY_NOTE}`,
      inputSchema,
      annotations: { readOnlyHint: true },
    },
    runTool({
      deps,
      name: "list_error_events",
      details: (input) => ({ id: input.id }),
      handler: async (input: z.infer<typeof inputSchema>) => {
        const group = await findErrorGroup({
          database: deps.database,
          projectIds: await resolveToolProjectIds({ deps }),
          id: input.id,
        });

        return listErrorEvents({
          context: deps.telemetry,
          projectId: group.projectId,
          fingerprint: group.fingerprint,
          cursor: input.cursor,
          limit: input.limit,
        });
      },
    }),
  );
