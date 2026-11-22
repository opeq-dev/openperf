import { Module } from "@nestjs/common";
import { getDrizzleToken } from "@nestjs/drizzle";
import { RateLimiter } from "@openperf/server/http";
import type { Database } from "@openperf/server/postgres";

import { ENVIRONMENT, type Environment } from "../../config";
import { isRateLimitEnabled } from "../http";
import { JobQueueService, JobsModule } from "../jobs";
import { ClickhouseConnection, ClickhouseModule, RedisModule, StateRedis } from "../stores";
import { createAuth } from "./better-auth";
import { AuthFailureLimiter, AuthToken } from "./constants";

@Module({
  imports: [ClickhouseModule, JobsModule, RedisModule],
  providers: [
    {
      provide: AuthToken,
      useFactory: (
        ...[database, environment, jobs, clickhouse]: [
          Database,
          Environment,
          JobQueueService,
          ClickhouseConnection,
        ]
      ) => createAuth({ clickhouse, database, environment, jobs }),
      inject: [getDrizzleToken(), ENVIRONMENT, JobQueueService, ClickhouseConnection],
    },
    {
      provide: AuthFailureLimiter,
      useFactory: (redis: StateRedis, environment: Environment) => {
        return new RateLimiter({
          redis,
          prefix: "api:auth-failure",
          limit: isRateLimitEnabled(environment)
            ? environment.RATE_LIMIT_AUTH_FAILURES_PER_MINUTE
            : 0,
          windowMs: 60_000,
        });
      },
      inject: [StateRedis, ENVIRONMENT],
    },
  ],
  exports: [AuthFailureLimiter, AuthToken],
})
export class AuthModule {}
