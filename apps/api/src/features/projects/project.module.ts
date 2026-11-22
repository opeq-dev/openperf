import { Module } from "@nestjs/common";
import { RateLimiter } from "@openperf/server/http";

import { AuditModule } from "../../common/audit";
import { isRateLimitEnabled } from "../../common/http";
import { JobsModule } from "../../common/jobs";
import { CacheModule, RedisModule, StateRedis } from "../../common/stores";
import { ENVIRONMENT, type Environment } from "../../config";
import { DemoProjectLimiter } from "./constants";
import { ProjectController } from "./project.controller";
import { ProjectService } from "./project.service";

@Module({
  imports: [AuditModule, CacheModule, JobsModule, RedisModule],
  controllers: [ProjectController],
  providers: [
    ProjectService,
    {
      provide: DemoProjectLimiter,
      useFactory: (redis: StateRedis, environment: Environment) => {
        return new RateLimiter({
          redis,
          prefix: "api:demo-project",
          limit: isRateLimitEnabled(environment) ? 1 : 0,
          windowMs: 3_600_000,
        });
      },
      inject: [StateRedis, ENVIRONMENT],
    },
  ],
})
export class ProjectModule {}
