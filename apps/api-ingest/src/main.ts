import { parseArgs } from "node:util";

import { configureLogging, logger } from "@openperf/server/logging";

import { environment } from "./config/environment";

configureLogging({ level: environment.LOG_LEVEL });

const {
  positionals: [command],
  values: assigned,
} = parseArgs({
  args: Bun.argv.slice(2),
  allowPositionals: true,
  options: { role: { type: "string" }, worker: { type: "string" } },
});

const run = async () => {
  if (command === "migrate") {
    const { runMigrations } = await import("./db/run-migrations");
    await runMigrations();
  } else if (command === "healthcheck") {
    const { checkHealth } = await import("./process/check-health");
    await checkHealth();
  } else if (command !== undefined) {
    logger.fatal({ command }, "Unknown command");
    process.exit(1);
  } else if (assigned.role === "exporter") {
    const { startExporter } = await import("./process/start-exporter");
    startExporter();
  } else if (assigned.role === "intake" || environment.INGEST_WORKERS === 1) {
    const { startIntake } = await import("./process/start-intake");
    await startIntake(assigned);
  } else if (process.platform === "linux") {
    const { startSupervisor } = await import("./process/start-supervisor");
    startSupervisor(environment.INGEST_WORKERS);
  } else {
    logger.warn(
      { platform: process.platform },
      "INGEST_WORKERS needs Linux to share the port; running one process",
    );
    const { startIntake } = await import("./process/start-intake");
    await startIntake();
  }
};

void run();
