import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { z } from "zod";

import { ORGANIZATION_HEADER } from "../common/auth";
import { bindTestRequest } from "./bind-test-request";
import { createTestOrganization } from "./create-test-organization";
import { signUpTestUser } from "./sign-up-test-user";

export const createTestTenant = async (app: NestFastifyApplication) => {
  const user = await signUpTestUser(app);
  const organizationId = await createTestOrganization({ app, cookie: user.cookie });
  const headers = { cookie: user.cookie, [ORGANIZATION_HEADER]: organizationId };
  const request = bindTestRequest({ app, headers });
  const response = await request({
    method: "POST",
    url: "/api/v1/projects",
    payload: { name: "Storefront", type: "js" },
  });

  return {
    ...user,
    organizationId,
    projectId: z.object({ id: z.string() }).parse(response.json()).id,
    headers,
    request,
  };
};
