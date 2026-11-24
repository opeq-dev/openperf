import { describe, expect, it } from "bun:test";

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

  it.each([
    {
      type: "alert_rule",
      expected: {
        to: "/$organizationSlug/settings/organization/alerts/$ruleId",
        params: { organizationSlug: "acme", ruleId: "x1" },
      },
    },
    {
      type: "api_token",
      expected: {
        to: "/$organizationSlug/settings/organization/api",
        params: { organizationSlug: "acme" },
      },
    },
    {
      type: "error_group",
      expected: {
        to: "/$organizationSlug/errors/$id",
        params: { organizationSlug: "acme", id: "x1" },
      },
    },
    {
      type: "integration",
      expected: {
        to: "/$organizationSlug/settings/organization/integrations",
        params: { organizationSlug: "acme" },
      },
    },
    {
      type: "invitation",
      expected: {
        to: "/$organizationSlug/settings/organization/members",
        params: { organizationSlug: "acme" },
      },
    },
    {
      type: "user",
      expected: {
        to: "/$organizationSlug/settings/organization/members",
        params: { organizationSlug: "acme" },
      },
    },
    {
      type: "organization",
      expected: {
        to: "/$organizationSlug/settings/organization/general",
        params: { organizationSlug: "acme" },
      },
    },
    {
      type: "release",
      expected: {
        to: "/$organizationSlug/releases/$id",
        params: { organizationSlug: "acme", id: "x1" },
      },
    },
    {
      type: "webhook",
      expected: {
        to: "/$organizationSlug/settings/organization/api/webhooks/$webhookId",
        params: { organizationSlug: "acme", webhookId: "x1" },
      },
    },
  ])("should link a $type target to its page", ({ type, expected }) => {
    expect(
      getAuditTargetLink({
        event: toEvent("project.updated", { type, id: "x1", label: "X" }),
        organizationSlug: "acme",
      }),
    ).toEqual(expected);
  });

  it("should not link when the target was deleted by the event", () => {
    expect(
      getAuditTargetLink({
        event: toEvent("project.deleted", { type: "project", id: "p1", label: "Web" }),
        organizationSlug: "acme",
      }),
    ).toBeNull();
  });

  it("should not link an event without a target", () => {
    expect(
      getAuditTargetLink({ event: toEvent("auth.signed_in", null), organizationSlug: "acme" }),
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
