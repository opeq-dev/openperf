import { createDatabase } from "@openperf/server/postgres";
import { describe, expect, it, vi } from "vite-plus/test";

import { AuditService } from "../../common/audit";
import { ImageStorageService } from "../../common/images";
import { ClickhouseConnection } from "../../common/stores";
import { buildTestRequest, createTestEnvironment } from "../../testing";
import { OrganizationService } from "./organization.service";
import { RequestScope } from "./request-scope";

const createScope = () => {
  const environment = createTestEnvironment();
  const organizations = new OrganizationService(
    createDatabase({ url: "postgresql://test:test@127.0.0.1:1/test" }).database,
    new ImageStorageService(null),
    new AuditService(new ClickhouseConnection(environment)),
    environment,
  );
  const resolveProjectIds = vi
    .spyOn(organizations, "resolveProjectIds")
    .mockResolvedValue(["p1", "p2"]);

  return { resolveProjectIds, scope: new RequestScope(organizations) };
};

const session = { user: { id: "u1" } };

describe("RequestScope", () => {
  it.each([
    { requested: undefined, expected: { organizationId: "org-1" } },
    { requested: [], expected: { organizationId: "org-1" } },
    { requested: ["p2"], expected: { organizationId: "org-1", requestedProjectIds: ["p2"] } },
  ])(
    "should resolve the projects of a member for the request $requested",
    async ({ requested, expected }) => {
      const { resolveProjectIds, scope } = createScope();
      const request = await buildTestRequest({
        organizationId: "org-1",
        organizationRole: "member",
        session,
      });
      expect(await scope.projectIds(request, requested)).toEqual(["p1", "p2"]);
      expect(resolveProjectIds).toHaveBeenCalledWith(expected);
    },
  );

  it("should scope an api token to its own organization", async () => {
    const { resolveProjectIds, scope } = createScope();
    const request = await buildTestRequest({
      apiToken: { id: "t1", name: "CI", organizationId: "org-1", scope: "write" },
      organizationId: "org-2",
    });
    await scope.projectIds(request);
    expect(resolveProjectIds).toHaveBeenCalledWith({ organizationId: "org-1" });
  });
});
