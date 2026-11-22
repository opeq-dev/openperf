import { captureException } from "../../../core";

export const registerRejectionHandler = (): void => {
  if (process.execArgv.some((arg) => arg.startsWith("--unhandled-rejections"))) {
    return;
  }

  process.on("unhandledRejection", (reason) => {
    captureException(reason, { handled: false });

    if (process.listenerCount("unhandledRejection") > 1) {
      return;
    }

    console.error(reason);
    process.exitCode = 1;
  });
};
