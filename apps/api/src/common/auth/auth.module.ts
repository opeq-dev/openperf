import { Module } from "@nestjs/common";
import { getDrizzleToken } from "@nestjs/drizzle";
import { Cache } from "@openperf/server/cache";
import { RateLimiter } from "@openperf/server/http";
import type { Database } from "@openperf/server/postgres";

import { ENVIRONMENT, type Environment } from "../../config";
import { isRateLimitEnabled } from "../http";
import { ImageModule, ImageStorageService } from "../images";
import { JobQueueService, JobsModule } from "../jobs";
import {
  CacheModule,
  ClickhouseConnection,
  ClickhouseModule,
  RedisModule,
  StateRedis,
} from "../stores";
import { createAuth } from "./better-auth";
import { AuthFailureLimiter, AuthToken } from "./constants";

const AUTH_FAIL_RATE_LIMIT_PER_MINUTE = 60;

@Module({
  imports: [CacheModule, ClickhouseModule, ImageModule, JobsModule, RedisModule],
  providers: [
    {
      provide: AuthToken,
      useFactory: (
        ...[database, environment, jobs, clickhouse, cache, images]: [
          Database,
          Environment,
          JobQueueService,
          ClickhouseConnection,
          Cache,
          ImageStorageService,
        ]
      ) => createAuth({ cache, clickhouse, database, environment, images, jobs }),
      inject: [
        getDrizzleToken(),
        ENVIRONMENT,
        JobQueueService,
        ClickhouseConnection,
        Cache,
        ImageStorageService,
      ],
    },
    {
      provide: AuthFailureLimiter,
      useFactory: (redis: StateRedis, environment: Environment) => {
        return new RateLimiter({
          redis,
          prefix: "api:auth-failure",
          limit: isRateLimitEnabled(environment) ? AUTH_FAIL_RATE_LIMIT_PER_MINUTE : 0,
          windowMs: 60_000,
        });
      },
      inject: [StateRedis, ENVIRONMENT],
    },
  ],
  exports: [AuthFailureLimiter, AuthToken],
})
export class AuthModule {}
