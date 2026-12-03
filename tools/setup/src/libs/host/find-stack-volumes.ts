import { COMPOSE_PROJECT } from "../../constants";
import { runCommand } from "../process";

export const findStackVolumes = async () => {
  const result = await runCommand({
    command: [
      "docker",
      "volume",
      "ls",
      "--quiet",
      "--filter",
      `label=com.docker.compose.project=${COMPOSE_PROJECT}`,
    ],
    cwd: "/",
  });

  return result.exitCode === 0 ? result.lines : [];
};
