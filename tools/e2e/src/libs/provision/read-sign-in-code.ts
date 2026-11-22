import { runCompose } from "../stack";

export const readSignInCode = async (email: string, attempts = 10): Promise<string> => {
  const query = `SELECT data #>> '{message,subject}' FROM pgboss.job WHERE name = 'email-send' AND data #>> '{message,to}' = '${email}' ORDER BY created_on DESC LIMIT 1`;
  const output = await runCompose([
    "exec",
    "-T",
    "postgres",
    "psql",
    "--username=openperf",
    "--tuples-only",
    "--no-align",
    `--command=${query}`,
  ]).text();
  const code = output.match(/\b\d{6}\b/u)?.[0];

  if (code) {
    return code;
  }

  if (attempts <= 1) {
    throw new Error(`No sign-in code was queued for ${email}`);
  }

  await Bun.sleep(200);

  return readSignInCode(email, attempts - 1);
};
