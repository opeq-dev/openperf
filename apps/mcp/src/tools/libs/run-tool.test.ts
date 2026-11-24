import { describe, expect, it, vi } from "bun:test";

import type { ClickhouseConnection } from "@openperf/server/clickhouse";

import { TOOL_RESULT_MAX_BYTES, TOOL_TEXT_MAX_LENGTH } from "./constants";
import { runTool } from "./run-tool";
import { ToolError } from "./tool-error";

const deps = {
  audit: {
    actor: { id: "token-1", label: "CI", type: "api_token" as const },
    ip: null,
    oauthClient: null,
    organizationId: "org-1",
    requestId: null,
    source: "mcp" as const,
    userAgent: null,
  },
  clickhouse: { insert: vi.fn<ClickhouseConnection["insert"]>().mockResolvedValue() },
};

const long = "a".repeat(TOOL_TEXT_MAX_LENGTH + 1);
const truncated = `${"a".repeat(TOOL_TEXT_MAX_LENGTH)}… [truncated from ${TOOL_TEXT_MAX_LENGTH + 1} characters]`;
const oversized = {
  data: Array.from({ length: Math.ceil(TOOL_RESULT_MAX_BYTES / TOOL_TEXT_MAX_LENGTH) + 1 }, () => {
    return "a".repeat(TOOL_TEXT_MAX_LENGTH);
  }),
};

describe("runTool", () => {
  it("should truncate long strings and keys nested in the result", async () => {
    const result = await runTool({
      deps,
      name: "list_logs",
      handler: () =>
        Promise.resolve({ data: [{ id: "log-1", body: long, attributes: { [long]: long } }] }),
    })({});

    expect(result.structuredContent).toEqual({
      data: [{ id: "log-1", body: truncated, attributes: { [truncated]: truncated } }],
    });
    expect(result.content).toEqual([
      { type: "text", text: JSON.stringify(result.structuredContent) },
    ]);
  });

  it("should reject a read result over the size limit", async () => {
    const call = runTool({ deps, name: "list_logs", handler: () => Promise.resolve(oversized) });

    await expect(call({})).rejects.toThrow(ToolError);
  });

  it.each([
    { kind: "a tool error", error: new ToolError("Trace not found"), message: "Trace not found" },
    { kind: "an unexpected error", error: new Error("socket closed"), message: "Internal error" },
  ])("should fail with $message when the handler throws $kind", async ({ error, message }) => {
    const call = runTool({ deps, name: "get_trace", handler: () => Promise.reject(error) });

    await expect(call({})).rejects.toThrow(new ToolError(message));
  });

  it("should return a write result over the size limit", async () => {
    const result = await runTool({
      deps,
      name: "update_error_group_status",
      changes: true,
      handler: () => Promise.resolve(oversized),
    })({});

    expect(result.structuredContent).toEqual(oversized);
  });
});
