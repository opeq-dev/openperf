import { z } from "zod";

import type { E2eContext } from "../../testing/types";
import { createOrganization } from "./create-organization";
import { postApi } from "./post-api";
import { signIn } from "./sign-in";

export const provision = async (): Promise<E2eContext> => {
  const cookie = await signIn(`${crypto.randomUUID()}@openperf.test`);
  const session = { cookie, organizationId: await createOrganization(cookie) };
  const project = z
    .object({ id: z.string(), dsn: z.string() })
    .parse(
      await postApi({ path: "/api/v1/projects", session, body: { name: "E2E", type: "node" } }),
    );
  const { token } = z
    .object({ token: z.string() })
    .parse(
      await postApi({ path: "/api/v1/api-tokens", session, body: { name: "e2e", scope: "write" } }),
    );

  return {
    ...session,
    apiToken: token,
    ingestKey: project.dsn,
    projectId: project.id,
    release: `e2e-${Date.now()}`,
  };
};
