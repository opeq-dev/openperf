import { parseArgs } from "node:util";

import { checkHealth } from "@openperf/server/health";
import { configureLogging, logger } from "@openperf/server/logging";

const {
  positionals: [command],
  values: assigned,
} = parseArgs({
  args: Bun.argv.slice(2),
  allowPositionals: true,
  options: { role: { type: "string" }, worker: { type: "string" } },
});

const run = async () => {
  if (command === "healthcheck") {
    await checkHealth({ defaultPort: 4100 });
    return;
  }

  const { environment } = await import("./config/environment");
  configureLogging({ level: environment.LOG_LEVEL });

  if (command === "migrate") {
    const { runMigrations } = await import("./db/run-migrations");
    await runMigrations();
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
