import { CADDY_COMPOSE_FILE, COMPOSE_FILE, ENV_FILE } from "../../constants";
import type { Install } from "../../types";

export const buildComposeCommand = (install: Install, args: string[]) => {
  return [
    "docker",
    "compose",
    "--env-file",
    `config/presets/${install.preset}.env`,
    "--env-file",
    ENV_FILE,
    "-f",
    COMPOSE_FILE,
    ...(install.proxy === "caddy" ? ["-f", CADDY_COMPOSE_FILE] : []),
    ...args,
  ];
};
