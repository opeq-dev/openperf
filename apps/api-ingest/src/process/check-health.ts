import { environment } from "../config/environment";

const HEALTHCHECK_TIMEOUT_MS = 2500;

export const checkHealth = async () => {
  const response = await fetch(`http://127.0.0.1:${environment.PORT}/healthz`, {
    signal: AbortSignal.timeout(HEALTHCHECK_TIMEOUT_MS),
  }).catch(() => undefined);

  process.exit(response?.ok ? 0 : 1);
};
