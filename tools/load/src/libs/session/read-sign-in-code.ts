import type { SQL } from "bun";
import { z } from "zod";

interface ReadSignInCodeParams {
  attempts?: number;
  client: SQL;
  email: string;
}

export const readSignInCode = async ({
  attempts = 10,
  client,
  email,
}: ReadSignInCodeParams): Promise<string> => {
  const jobs = z.array(z.object({ subject: z.string() })).parse(
    await client`
      SELECT data #>> '{message,subject}' AS subject
      FROM pgboss.job
      WHERE name = 'email-send' AND data #>> '{message,to}' = ${email}
      ORDER BY created_on DESC
      LIMIT 1
    `,
  );
  const code = jobs[0]?.subject.match(/\b\d{6}\b/u)?.[0];

  if (code) {
    return code;
  }

  if (attempts <= 1) {
    throw new Error(`No sign-in code was queued for ${email}`);
  }

  await Bun.sleep(200);

  return readSignInCode({ client, email, attempts: attempts - 1 });
};
