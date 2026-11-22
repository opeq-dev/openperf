import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { z } from "zod";

import { bindTestRequest } from "./bind-test-request";
import type { createTestTenant } from "./create-test-tenant";

interface CreateTestApiTokenParams {
  app: NestFastifyApplication;
  scope: "read" | "write";
  tenant: Pick<Awaited<ReturnType<typeof createTestTenant>>, "request">;
}

export const createTestApiToken = async ({ app, scope, tenant }: CreateTestApiTokenParams) => {
  const response = await tenant.request({
    method: "POST",
    url: "/api/v1/api-tokens",
    payload: { name: `ci-${scope}`, scope },
  });
  const { id, token } = z.object({ id: z.string(), token: z.string() }).parse(response.json());

  return {
    id,
    token,
    request: bindTestRequest({ app, headers: { authorization: `Bearer ${token}` } }),
  };
};
