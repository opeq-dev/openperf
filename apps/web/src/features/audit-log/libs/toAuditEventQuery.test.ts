import { describe, expect, it } from "vite-plus/test";

import { toAuditEventQuery } from "./toAuditEventQuery";

const now = Date.parse("2026-11-05T12:00:00.000Z");

describe("toAuditEventQuery", () => {
  it("should cover the last 30 days when no range is chosen", () => {
    expect(toAuditEventQuery({ now, search: {} }).from).toBe("2026-10-06T12:00:00.000Z");
  });

  it("should expand a category into its actions", () => {
    expect(toAuditEventQuery({ now, search: { category: "members" } }).action).toEqual([
      "invitation.sent",
      "invitation.accepted",
      "invitation.canceled",
      "member.role_changed",
      "member.removed",
    ]);
  });

  it("should leave actions and sources out when no filter is set", () => {
    expect(toAuditEventQuery({ now, search: {} })).toMatchObject({
      action: undefined,
      source: undefined,
    });
  });
});
