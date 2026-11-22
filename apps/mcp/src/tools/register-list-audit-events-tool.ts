import type { McpServer } from "@modelcontextprotocol/server";
import { listAuditEvents } from "@openperf/server/audit";
import { auditActionSchema, auditSourceSchema } from "@openperf/shared";
import { z } from "zod";

import type { ToolDeps } from "../types";
import { runTool } from "./libs";
import { cursorInputSchema, limitInputSchema, windowInputSchema } from "./schemas";

const inputSchema = z.object({
  ...windowInputSchema,
  actorId: z.string().min(1).optional().describe("Only entries by this user or API token id."),
  action: z.array(auditActionSchema).optional().describe("Actions such as project.updated."),
  source: z.array(auditSourceSchema).optional().describe("Where the change came from."),
  cursor: cursorInputSchema,
  limit: limitInputSchema(200, 50),
});

export const registerListAuditEventsTool = (server: McpServer, deps: ToolDeps) =>
  server.registerTool(
    "list_audit_events",
    {
      title: "List audit events",
      description:
        "List the audit log of the organization, newest first: who did what, to what, and from where.",
      inputSchema,
      annotations: { readOnlyHint: true },
    },
    runTool({
      deps,
      name: "list_audit_events",
      details: (input) => ({
        from: input.from,
        to: input.to,
        actorId: input.actorId,
        action: input.action,
        source: input.source,
      }),
      handler: async (input: z.infer<typeof inputSchema>) =>
        listAuditEvents({
          clickhouse: deps.telemetry.clickhouse,
          organizationId: deps.principal.organizationId,
          filter: {
            from: input.from,
            to: input.to,
            actorId: input.actorId,
            actions: input.action,
            sources: input.source,
          },
          cursor: input.cursor,
          limit: input.limit,
        }),
    }),
  );
