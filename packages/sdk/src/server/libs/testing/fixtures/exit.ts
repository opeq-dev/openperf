import { writeSync } from "node:fs";

import { onExit } from "signal-exit";

import { getProcessEnv, initServer } from "../../..";
import { captureException, startSpan } from "../../../../core";
import { EXIT_FLUSH_TIMEOUT_MS } from "../../../constants";
import { DOMAIN_LISTENER_NAME } from "../../process/constants";

const [scenario] = process.argv.slice(2);

initServer({ env: getProcessEnv(), instrumentations: () => [], options: {} });
startSpan({ name: `before ${scenario}` }, () => undefined);

if (scenario !== "before-exit") {
  setTimeout(
    () => {
      process.stdout.write("still running\n");
    },
    scenario === "app-error-handler" ? 100 : EXIT_FLUSH_TIMEOUT_MS + 1000,
  );
}

if (scenario === "app-signal-handler") {
  process.on("SIGTERM", () => {
    setTimeout(() => process.exit(0), 200);
  });
}

if (scenario === "signal-exit") {
  onExit(() => {
    writeSync(1, "exit hook\n");
  });
}

if (scenario === "app-signal-handler" || scenario === "signal" || scenario === "signal-exit") {
  process.kill(process.pid, "SIGTERM");
}

if (scenario === "app-error-handler") {
  process.on("uncaughtException", () => undefined);
}

if (scenario === "error-handler-sdk") {
  process.on(
    "uncaughtException",
    Object.assign(() => undefined, { _errorHandler: true }),
  );
}

if (scenario === "domain") {
  process.on(
    "uncaughtException",
    Object.defineProperty(() => undefined, "name", { value: DOMAIN_LISTENER_NAME }),
  );
}

if (scenario === "crash" || scenario === "domain") {
  console.error = (error: Error) => {
    writeSync(1, `printed ${error.message}\n`);
  };
}

if (
  scenario === "app-error-handler" ||
  scenario === "crash" ||
  scenario === "domain" ||
  scenario === "error-handler-sdk"
) {
  setTimeout(() => {
    throw new Error(`crash in ${scenario}`);
  }, 0);
}

if (scenario === "before-exit") {
  let rounds = 0;
  process.on("beforeExit", () => {
    rounds += 1;

    if (rounds <= 2) {
      captureException(new Error(`late ${rounds}`));
    }
  });
}
