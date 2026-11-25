import { parseArgs } from "node:util";

import { checkHealth } from "@openperf/server/health";
import { configureLogging, logger } from "@openperf/server/logging";

const {
  positionals: [command],
} = parseArgs({ args: Bun.argv.slice(2), allowPositionals: true });

const run = async () => {
  if (command === "healthcheck") {
    await checkHealth({ defaultPort: 4400 });
  } else if (command === undefined) {
    const { startWorker } = await import("./start-worker");
    await startWorker();
  } else {
    configureLogging({ level: "info" });
    logger.fatal({ command }, "Unknown command");
    process.exit(1);
  }
};

void run();
