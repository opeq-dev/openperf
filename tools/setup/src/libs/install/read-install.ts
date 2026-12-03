import { join } from "node:path";

import { CADDY_COMPOSE_FILE, ENV_FILE, PRESETS } from "../../constants";
import type { Install } from "../../types";

export const readInstall = async (directory: string): Promise<Install> => {
  const envFile = Bun.file(join(directory, ENV_FILE));

  if (!(await envFile.exists())) {
    throw new Error(
      `No install in ${directory}. Pass --dir <path>, or run \`openperf-setup init\` first.`,
    );
  }

  const name = /^OPENPERF_PRESET=(?<preset>\w+)$/mu.exec(await envFile.text())?.groups?.["preset"];
  const preset = PRESETS.find((candidate) => candidate === name);

  if (!preset) {
    throw new Error(
      `${join(directory, ENV_FILE)} needs OPENPERF_PRESET set to ${PRESETS.join(", ")}.`,
    );
  }

  return {
    directory,
    preset,
    proxy: (await Bun.file(join(directory, CADDY_COMPOSE_FILE)).exists()) ? "caddy" : "external",
  };
};
