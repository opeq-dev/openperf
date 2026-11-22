import type { Level } from "pino";

import { logger } from "./logger";

interface ConfigureLoggingParams {
  level: Level;
}

export const configureLogging = ({ level }: ConfigureLoggingParams) => {
  logger.level = level;

  process.on("uncaughtException", (err) => {
    logger.fatal({ err }, "Uncaught exception");
    process.exit(1);
  });
  process.on("unhandledRejection", (err) => {
    logger.fatal({ err }, "Unhandled rejection");
    process.exit(1);
  });
};
