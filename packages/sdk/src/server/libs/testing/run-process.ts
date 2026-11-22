import { execFile, type ExecFileException } from "node:child_process";
import { promisify } from "node:util";

import type { Env } from "../../../core";
import { getProcessEnv } from "../env";
import { PROCESS_TIMEOUT_MS } from "./constants";
import type { ExitedProcess } from "./types";

export interface RunProcessParams {
  args: string[];
  command: string;
  env?: Env;
}

export const runProcess = async ({
  args,
  command,
  env,
}: RunProcessParams): Promise<ExitedProcess> => {
  return promisify(execFile)(command, args, {
    env: { ...getProcessEnv(), ...env },
    timeout: PROCESS_TIMEOUT_MS,
  }).then(
    ({ stdout }) => ({ code: 0, signal: null, stdout }),
    (error: { stdout: string } & ExecFileException) => {
      if (typeof error.code === "string") {
        throw error;
      }

      return { code: error.code ?? null, signal: error.signal ?? null, stdout: error.stdout };
    },
  );
};
