import { z } from "zod";

import type { E2eContext } from "../../testing/types";
import { createOrganization } from "./create-organization";
import { postApi } from "./post-api";
import { signIn } from "./sign-in";

export const provision = async (): Promise<E2eContext> => {
  const cookie = await signIn(`${crypto.randomUUID()}@openperf.test`);
  const session = { cookie, organizationId: await createOrganization(cookie) };
  const [browser, node, bun] = await Promise.all(
    (["js", "node", "bun"] as const).map(async (type) => {
      return z.object({ id: z.string(), dsn: z.string() }).parse(
        await postApi({
          path: "/api/v1/projects",
          session,
          body: { name: `E2E ${type}`, type },
        }),
      );
    }),
  );

  if (!browser || !node || !bun) {
    throw new Error("The E2E projects were not created");
  }
  const { token } = z
    .object({ token: z.string() })
    .parse(
      await postApi({ path: "/api/v1/api-tokens", session, body: { name: "e2e", scope: "write" } }),
    );

  return {
    ...session,
    apiToken: token,
    projects: { browser, node, bun },
    release: `e2e-${Date.now()}`,
  };
};
