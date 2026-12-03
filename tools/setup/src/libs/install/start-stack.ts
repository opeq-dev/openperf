import { taskLog } from "@clack/prompts";

import type { Install } from "../../types";
import { runCommand } from "../process";
import { buildComposeCommand } from "./build-compose-command";

const STEPS = [
  { title: "Pulling images", done: "Images pulled", args: ["pull"] },
  { title: "Starting services", done: "Services are healthy", args: ["up", "-d", "--wait"] },
];

export const startStack = async (install: Install) => {
  for (const step of STEPS) {
    const task = taskLog({ title: step.title });
    const result = await runCommand({
      command: buildComposeCommand(install, step.args),
      cwd: install.directory,
      onLine: (line) => {
        task.message(line);
      },
    });

    if (result.exitCode !== 0) {
      task.error(`${step.title} failed`);
      throw new Error("Fix the problem above, then run `openperf-setup up`.");
    }

    task.success(step.done);
  }
};
