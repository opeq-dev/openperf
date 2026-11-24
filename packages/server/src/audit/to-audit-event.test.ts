import { describe, expect, it } from "bun:test";

import { toAuditEvent } from "./to-audit-event";
import { toAuditRow } from "./to-audit-row";
import type { AuditContext, AuditEventInput } from "./types";

const context: AuditContext = {
  actor: { type: "user", id: "user-1", label: "Ada" },
  ip: null,
  oauthClient: null,
  organizationId: "organization",
  requestId: null,
  source: "web",
  userAgent: null,
};

const read = (overrides: Partial<AuditContext>, event: AuditEventInput) =>
  toAuditEvent(
    toAuditRow({
      context: { ...context, ...overrides },
      event,
      id: "event-1",
      occurredAt: new Date("2026-10-02T12:00:00.000Z"),
    }),
  );

describe("toAuditEvent", () => {
  it("should read back the OAuth client and the target of an event", () => {
    expect(
      read(
        { oauthClient: { id: "client-1", name: "Claude" } },
        { action: "project.updated", target: { type: "project", id: "p1", label: "Web" } },
      ),
    ).toMatchObject({
      oauthClient: { id: "client-1", name: "Claude" },
      target: { type: "project", id: "p1", label: "Web" },
    });
  });

  it("should leave the blank optional fields of an event empty", () => {
    expect(read({}, { action: "project.updated" })).toMatchObject({
      oauthClient: null,
      target: null,
      projectId: null,
      errorCode: null,
      ip: null,
      details: {},
    });
  });
});
