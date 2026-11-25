import { parseArgs } from "node:util";

import { checkHealth } from "@openperf/server/health";
import { configureLogging, logger } from "@openperf/server/logging";

const {
  positionals: [command],
} = parseArgs({ args: Bun.argv.slice(2), allowPositionals: true });

const run = async () => {
  if (command === "healthcheck") {
    await checkHealth({ defaultPort: 4000, path: "/health/ready" });
  } else if (command === "migrate") {
    const { runMigrations } = await import("./db/run-migrations");
    await runMigrations();
  } else if (command === undefined) {
    const { startServer } = await import("./start-server");
    await startServer();
  } else {
    configureLogging({ level: "info" });
    logger.fatal({ command }, "Unknown command");
    process.exit(1);
  }
};

void run();
