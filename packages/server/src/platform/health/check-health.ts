const HEALTHCHECK_TIMEOUT_MS = 2500;

interface CheckHealthParams {
  defaultPort: number;
  env?: Record<string, string | undefined>;
  path?: string;
}

const readPort = (fallback: number, env: Record<string, string | undefined>) => {
  const parsed = Number(env.PORT);

  return Number.isInteger(parsed) && parsed >= 1 && parsed <= 65_535 ? parsed : fallback;
};

export const checkHealth = async ({
  defaultPort,
  env = Bun.env,
  path = "/healthz",
}: CheckHealthParams) => {
  const response = await fetch(`http://127.0.0.1:${readPort(defaultPort, env)}${path}`, {
    signal: AbortSignal.timeout(HEALTHCHECK_TIMEOUT_MS),
  }).catch(() => undefined);

  process.exit(response?.ok ? 0 : 1);
};
