import { describe, expect, it } from "vite-plus/test";

import type { AuditEvent } from "@/libs/api";

import { getAuditTargetLink } from "./getAuditTargetLink";

const toEvent = (action: AuditEvent["action"], target: AuditEvent["target"]): AuditEvent => ({
  id: "e1",
  occurredAt: "2026-11-05T00:00:00.000Z",
  action,
  source: "web",
  outcome: "success",
  errorCode: null,
  actor: { type: "user", id: "u1", label: "Ada" },
  oauthClient: null,
  target,
  projectId: null,
  durationMs: null,
  ip: null,
  userAgent: null,
  requestId: null,
  details: {},
});

describe("getAuditTargetLink", () => {
  it("should link to the page of the target", () => {
    expect(
      getAuditTargetLink({
        event: toEvent("project.updated", { type: "project", id: "p1", label: "Web" }),
        organizationSlug: "acme",
      }),
    ).toEqual({
      to: "/$organizationSlug/settings/organization/projects/$projectId",
      params: { organizationSlug: "acme", projectId: "p1" },
    });
  });

  it("should not link when the target was deleted by the event", () => {
    expect(
      getAuditTargetLink({
        event: toEvent("project.deleted", { type: "project", id: "p1", label: "Web" }),
        organizationSlug: "acme",
      }),
    ).toBeNull();
  });

  it("should not link a target without its own page", () => {
    expect(
      getAuditTargetLink({
        event: toEvent("mcp.tool_called", {
          type: "mcp_tool",
          id: "list_logs",
          label: "list_logs",
        }),
        organizationSlug: "acme",
      }),
    ).toBeNull();
  });
});
