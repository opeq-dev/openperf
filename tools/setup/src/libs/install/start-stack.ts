import { log } from "@clack/prompts";

import type { Install } from "../../types";
import { buildComposeCommand } from "./build-compose-command";

const STEPS = [
  { title: "Pulling images", done: "Images pulled", args: ["pull"] },
  { title: "Starting services", done: "Services are healthy", args: ["up", "-d", "--wait"] },
];

export const startStack = async (install: Install) => {
  for (const step of STEPS) {
    log.step(step.title);
    const exitCode = await Bun.spawn(buildComposeCommand(install, step.args), {
      cwd: install.directory,
      stdio: ["inherit", "inherit", "inherit"],
    }).exited;

    if (exitCode !== 0) {
      throw new Error(
        `${step.title} failed. Fix the problem above, then run \`openperf-setup up\`.`,
      );
    }

    log.success(step.done);
  }
};
