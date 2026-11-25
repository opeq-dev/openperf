import { configureLogging, logger } from "@openperf/server/logging";

import { readEnvironment } from "./config";
import { createApp } from "./create-app";

export const startServer = async () => {
  const environment = readEnvironment();
  configureLogging({ level: environment.LOG_LEVEL });

  const app = await createApp(environment);
  await app.listen(environment.PORT, "0.0.0.0");
  logger.info({ url: await app.getUrl() }, "Listening");
};
