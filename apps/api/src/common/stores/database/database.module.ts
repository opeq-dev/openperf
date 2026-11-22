import { DrizzleModule } from "@nestjs/drizzle";
import { createDatabase } from "@openperf/server/postgres";

import { ENVIRONMENT, type Environment } from "../../../config";

export const DatabaseModule = DrizzleModule.forRootAsync({
  useFactory: (environment: Environment) => ({
    db: createDatabase({
      url: environment.DATABASE_URL,
      maxConnections: environment.DATABASE_MAX_CONNECTIONS,
    }).database,
  }),
  inject: [ENVIRONMENT],
});
