import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { z } from "zod";

import { postTestAuth } from "./post-test-auth";

interface CreateTestOrganizationParams {
  app: NestFastifyApplication;
  cookie: string;
}

export const createTestOrganization = async ({ app, cookie }: CreateTestOrganizationParams) => {
  const slug = `org-${crypto.randomUUID()}`;
  const response = await postTestAuth({
    app,
    cookie,
    path: "/organization/create",
    payload: { name: slug, slug },
  });

  if (response.statusCode !== 200) {
    throw new Error(`Organization creation failed with ${response.statusCode}: ${response.body}`);
  }

  return z.object({ id: z.string() }).parse(response.json()).id;
};
