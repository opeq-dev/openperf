import { parseArgs } from "node:util";

import { captureException } from "../../../core";
import { getProcessEnv } from "../../../server";

export const registerRejectionHandler = (): void => {
  const { values } = parseArgs({
    args: [...(getProcessEnv().NODE_OPTIONS?.split(/\s+/u) ?? []), ...process.execArgv],
    allowPositionals: true,
    options: { "unhandled-rejections": { type: "string" } },
    strict: false,
  });
  const mode = values["unhandled-rejections"];

  if (mode !== undefined && mode !== "throw") {
    return;
  }

  process.on("unhandledRejection", (reason) => {
    if (process.listenerCount("unhandledRejection") > 1) {
      captureException(reason, { handled: false });
      return;
    }

    throw reason;
  });
};
