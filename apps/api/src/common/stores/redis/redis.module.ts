import { Module } from "@nestjs/common";

import { ENVIRONMENT, type Environment } from "../../../config";
import { StateRedis } from "./state-redis";

@Module({
  providers: [
    {
      provide: StateRedis,
      useFactory: (environment: Environment) => new StateRedis(environment.REDIS_STATE_URL),
      inject: [ENVIRONMENT],
    },
  ],
  exports: [StateRedis],
})
export class RedisModule {}
