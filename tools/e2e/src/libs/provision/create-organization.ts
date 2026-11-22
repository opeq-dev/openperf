import { z } from "zod";

import { postAuth } from "./post-auth";

export const createOrganization = async (cookie: string) => {
  const slug = `e2e-${crypto.randomUUID()}`;
  const response = await postAuth({
    path: "/organization/create",
    cookie,
    body: { name: slug, slug },
  });

  return z.object({ id: z.string() }).parse(await response.json()).id;
};
