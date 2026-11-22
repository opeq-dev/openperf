import type { NestFastifyApplication } from "@nestjs/platform-fastify";

import { addTestMember } from "./add-test-member";
import { createTestTenant } from "./create-test-tenant";

interface CreateTestTenantsParams {
  app: NestFastifyApplication;
  role: "admin" | "member";
}

export const createTestTenants = async ({ app, role }: CreateTestTenantsParams) => {
  const owner = await createTestTenant(app);

  return {
    owner,
    outsider: await createTestTenant(app),
    teammate: await addTestMember({ app, owner, role }),
  };
};
