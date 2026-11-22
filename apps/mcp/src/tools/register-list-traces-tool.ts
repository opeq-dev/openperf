import type { McpServer } from "@modelcontextprotocol/server";
import { platformSchema } from "@openperf/server/otlp";
import { listTraces } from "@openperf/server/traces";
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
  name: z.string().max(500).optional().describe("Text to look for in the root span name."),
  environment: environmentInputSchema,
  platform: z.array(platformSchema).optional(),
  minDurationMs: z.number().min(0).max(3_600_000).optional().describe("Slowest traces only."),
  errorsOnly: z.boolean().optional().describe("Only traces with a failed span."),
  limit: limitInputSchema(100, 25),
  cursor: cursorInputSchema,
});

export const registerListTracesTool = (server: McpServer, deps: ToolDeps) =>
  server.registerTool(
    "list_traces",
    {
      title: "List traces",
      description: `List traces in a time range with their root span, duration and status. Use get_trace for the spans. ${TELEMETRY_NOTE}`,
      inputSchema,
      annotations: { readOnlyHint: true },
    },
    runTool({
      deps,
      name: "list_traces",
      details: (input) => ({
        projectIds: input.projectIds,
        from: input.from,
        to: input.to,
        environment: input.environment,
        platform: input.platform,
        errorsOnly: input.errorsOnly,
      }),
      handler: async (input: z.infer<typeof inputSchema>) => {
        const [projectIds] = await Promise.all([
          resolveToolProjectIds({ deps }),
          resolveToolProjectIds({ deps, projectIds: input.projectIds }),
        ]);

        return listTraces({
          context: deps.telemetry,
          projectIds,
          filter: {
            ...toQueryWindow(input),
            projectIds: input.projectIds,
            name: input.name,
            environment: input.environment,
            platform: input.platform,
            minDurationMs: input.minDurationMs,
            errorsOnly: input.errorsOnly,
          },
          limit: input.limit,
          cursor: input.cursor,
        });
      },
    }),
  );
