import type { McpServer } from "@modelcontextprotocol/server";
import { listLogs } from "@openperf/server/logs";
import { severitySchema } from "@openperf/shared";
import { z } from "zod";

import type { ToolDeps } from "../types";
import { resolveToolProjectIds, runTool, TELEMETRY_NOTE, toQueryWindow } from "./libs";
import {
  cursorInputSchema,
  environmentInputSchema,
  limitInputSchema,
  projectIdsInputSchema,
  windowInputSchema,
} from "./schemas";

const inputSchema = z.object({
  projectIds: projectIdsInputSchema,
  ...windowInputSchema,
  message: z
    .string()
    .max(500)
    .optional()
    .describe("Whole words to look for in the log message, matched in this order."),
  environment: environmentInputSchema,
  severity: z.array(severitySchema).optional(),
  traceId: z.string().min(1).max(32).optional().describe("Only logs written inside this trace."),
  cursor: cursorInputSchema,
  limit: limitInputSchema(200, 50),
});

export const registerListLogsTool = (server: McpServer, deps: ToolDeps) =>
  server.registerTool(
    "list_logs",
    {
      title: "List logs",
      description: `List log records in a time range, newest first. ${TELEMETRY_NOTE}`,
      inputSchema,
      annotations: { readOnlyHint: true },
    },
    runTool({
      deps,
      name: "list_logs",
      details: (input) => ({
        projectIds: input.projectIds,
        from: input.from,
        to: input.to,
        environment: input.environment,
        severity: input.severity,
        traceId: input.traceId,
      }),
      handler: async (input: z.infer<typeof inputSchema>) =>
        listLogs({
          context: deps.telemetry,
          projectIds: await resolveToolProjectIds({ deps, projectIds: input.projectIds }),
          filter: {
            ...toQueryWindow(input),
            message: input.message,
            environment: input.environment,
            severity: input.severity,
            traceId: input.traceId,
          },
          cursor: input.cursor,
          limit: input.limit,
        }),
    }),
  );
