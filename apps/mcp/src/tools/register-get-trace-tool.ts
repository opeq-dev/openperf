import type { McpServer } from "@modelcontextprotocol/server";
import { TRACE_ERROR_LIMIT } from "@openperf/server/errors";
import { findTrace, TRACE_SPAN_LIMIT, traceIdSchema } from "@openperf/server/traces";
import { z } from "zod";

import type { ToolDeps } from "../types";
import { resolveToolProjectIds, runTool, TELEMETRY_NOTE } from "./libs";
import { limitInputSchema } from "./schemas";

const inputSchema = z.object({
  traceId: traceIdSchema.describe("Trace id, 32 hex characters."),
  spanLimit: limitInputSchema(TRACE_SPAN_LIMIT, 100).describe(
    "Maximum number of spans to return, earliest first.",
  ),
  logLimit: limitInputSchema(200, 50).describe("Maximum number of logs to return, earliest first."),
  errorLimit: limitInputSchema(TRACE_ERROR_LIMIT, 20).describe(
    "Maximum number of errors to return, earliest first.",
  ),
});

export const registerGetTraceTool = (server: McpServer, deps: ToolDeps) =>
  server.registerTool(
    "get_trace",
    {
      title: "Get trace",
      description: `Get one trace with its spans, the errors raised in it and its logs. spanCount, logCount and errorCount give the totals when the limits cut the lists. ${TELEMETRY_NOTE}`,
      inputSchema,
      annotations: { readOnlyHint: true },
    },
    runTool({
      deps,
      name: "get_trace",
      details: (input) => ({ traceId: input.traceId }),
      handler: async ({ traceId, spanLimit, logLimit, errorLimit }: z.infer<typeof inputSchema>) =>
        findTrace({
          context: deps.telemetry,
          database: deps.database,
          projectIds: await resolveToolProjectIds({ deps }),
          traceId,
          spanLimit,
          logLimit,
          errorLimit,
        }),
    }),
  );
