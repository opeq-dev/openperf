import { COMPOSE_ENV_FILE } from "../../testing/constants";

export const writeComposeEnv = (values: Record<string, string>) =>
  Bun.write(
    COMPOSE_ENV_FILE,
    Object.entries(values)
      .map(([key, value]) => `${key}=${value}\n`)
      .join(""),
  );
