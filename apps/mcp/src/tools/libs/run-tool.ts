import type { CallToolResult } from "@modelcontextprotocol/server";
import { AuditError, recordAuditEvents } from "@openperf/server/audit";
import { TelemetryError } from "@openperf/server/clickhouse";
import { logger } from "@openperf/server/logging";
import { z } from "zod";

import type { ToolDeps } from "../../types";
import { TOOL_RESULT_MAX_BYTES } from "./constants";
import { ToolError } from "./tool-error";
import { truncateText } from "./truncate-text";

const log = logger.child({ module: "mcp-tools" });

interface RunToolParams<Input, Result> {
  changes?: boolean;
  deps: Pick<ToolDeps, "audit" | "clickhouse">;
  details?: (input: Input, result: Result | undefined) => Record<string, unknown>;
  handler: (input: Input) => Promise<Result>;
  name: string;
}

const toErrorCode = (error: unknown) => {
  if (error instanceof TelemetryError || error instanceof AuditError) {
    return error.code;
  }

  return error instanceof ToolError ? "TOOL_ERROR" : "INTERNAL_ERROR";
};

export const runTool =
  <Input, Result>({
    changes = false,
    deps,
    details,
    handler,
    name,
  }: RunToolParams<Input, Result>) =>
  async (input: Input): Promise<CallToolResult> => {
    const startedAt = performance.now();
    const record = (result: Result | undefined, errorCode: null | string) =>
      recordAuditEvents({
        clickhouse: deps.clickhouse,
        context: deps.audit,
        confirm: changes,
        events: [
          {
            action: "mcp.tool_called",
            target: { type: "mcp_tool", id: name, label: name },
            outcome: errorCode ? "failure" : "success",
            errorCode,
            durationMs: performance.now() - startedAt,
            details: details?.(input, result),
          },
        ],
      });

    try {
      const result = await handler(input);
      const text = JSON.stringify(result, (_key, value: unknown) => {
        if (typeof value === "string") {
          return truncateText(value);
        }

        return value !== null && typeof value === "object" && !Array.isArray(value)
          ? Object.fromEntries(
              Object.entries(value).map(([key, item]) => [truncateText(key), item]),
            )
          : value;
      });
      const bytes = Buffer.byteLength(text);

      if (!changes && bytes > TOOL_RESULT_MAX_BYTES) {
        throw new ToolError(
          `Result is ${Math.ceil(bytes / 1000)} KB, over the ${TOOL_RESULT_MAX_BYTES / 1000} KB limit. Lower the limits, shorten the time range or add filters.`,
        );
      }

      await record(result, null);

      return {
        content: [{ type: "text", text }],
        structuredContent: z.record(z.string(), z.unknown()).parse(JSON.parse(text)),
      };
    } catch (error) {
      await record(undefined, toErrorCode(error));

      if (
        error instanceof ToolError ||
        error instanceof TelemetryError ||
        error instanceof AuditError
      ) {
        throw error;
      }

      log.error({ tool: name, err: error }, "Tool failed");
      throw new ToolError("Internal error");
    }
  };
