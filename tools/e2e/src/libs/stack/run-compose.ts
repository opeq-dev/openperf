import { existsSync } from "node:fs";

import { COMPOSE_ENV_FILE, COMPOSE_FILE } from "../../testing/constants";

export const runCompose = (args: string[]) => {
  const envFile = existsSync(COMPOSE_ENV_FILE) ? ["--env-file", COMPOSE_ENV_FILE] : [];

  return Bun.$`docker compose --file ${COMPOSE_FILE} ${envFile} ${args}`;
};
