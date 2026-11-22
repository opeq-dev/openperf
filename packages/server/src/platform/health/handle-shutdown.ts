import { logger } from "../logging";

const log = logger.child({ module: "shutdown" });

interface HandleShutdownParams {
  stop: () => Promise<void>;
}

export const handleShutdown = (params: HandleShutdownParams) => {
  let stopping = false;

  const shutdown = async (signal: NodeJS.Signals) => {
    if (stopping) {
      return;
    }

    stopping = true;
    log.info({ signal }, "Shutting down");
    await params.stop();
    process.exit(0);
  };

  process.on("SIGTERM", () => void shutdown("SIGTERM"));
  process.on("SIGINT", () => void shutdown("SIGINT"));
};
