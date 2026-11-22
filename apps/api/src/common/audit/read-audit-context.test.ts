import { describe, expect, it } from "vite-plus/test";

import { buildTestRequest } from "../../testing";
import { auditRequests } from "./audit-requests";
import { readAuditContext } from "./read-audit-context";

describe("readAuditContext", () => {
  it("should throw outside a request", () => {
    expect(() => readAuditContext()).toThrow("An audit event needs a request");
  });

  it("should read the context of the current request", async () => {
    const request = await buildTestRequest({
      organizationId: "org-1",
      session: { user: { id: "user-1", name: "Ada" } },
    });

    expect(auditRequests.run(request, readAuditContext)).toMatchObject({
      organizationId: "org-1",
      actor: { type: "user", id: "user-1", label: "Ada" },
    });
  });
});
