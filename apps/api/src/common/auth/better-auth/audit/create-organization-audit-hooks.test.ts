import { describe, expect, it, vi } from "vite-plus/test";

import { createOrganizationAuditHooks } from "./create-organization-audit-hooks";

const memberData = {
  member: { organizationId: "org-1", role: "member", userId: "user-2" },
  user: { id: "user-2", email: "member@openperf.test", name: "Member" },
};

describe("createOrganizationAuditHooks", () => {
  it.each([
    { name: "a removed member", record: "afterRemoveMember" },
    { name: "a role change", record: "afterUpdateMemberRole" },
  ] as const)("should record nothing for $name without a session", async ({ record }) => {
    const insert = vi.fn<() => Promise<void>>();

    await createOrganizationAuditHooks({
      clickhouse: { insert, command: vi.fn<() => Promise<void>>() },
    })[record]({
      ...memberData,
      previousRole: "admin",
    });

    expect(insert).not.toHaveBeenCalled();
  });
});
