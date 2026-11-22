import { createDatabase, member } from "@openperf/server/postgres";
import { z } from "zod";

import { postAuth } from "./post-auth";
import { readSignInCode } from "./read-sign-in-code";

interface OpenSessionParams {
  apiUrl: string;
  databaseUrl: string;
  organizationId: string;
  origin: string;
}

export const openSession = async ({
  apiUrl,
  databaseUrl,
  organizationId,
  origin,
}: OpenSessionParams) => {
  const email = `${crypto.randomUUID()}@openperf.test`;
  const { client, database } = createDatabase({ url: databaseUrl });

  try {
    await postAuth({
      apiUrl,
      origin,
      path: "/email-otp/send-verification-otp",
      body: { email, type: "sign-in" },
    });

    const response = await postAuth({
      apiUrl,
      origin,
      path: "/sign-in/email-otp",
      body: { email, name: "Load", otp: await readSignInCode({ client, email }) },
    });

    await database.insert(member).values({
      id: crypto.randomUUID(),
      organizationId,
      role: "member",
      userId: z.object({ user: z.object({ id: z.string() }) }).parse(await response.json()).user.id,
    });

    return response.headers
      .getSetCookie()
      .map((cookie) => cookie.split(";")[0])
      .join("; ");
  } finally {
    await client.close();
  }
};
