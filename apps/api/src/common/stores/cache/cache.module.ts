import { Module, type OnApplicationShutdown } from "@nestjs/common";
import { Cache, createCache } from "@openperf/server/cache";

import { ENVIRONMENT, type Environment } from "../../../config";
import { L1_MAX_BYTES } from "./constants";

@Module({
  providers: [
    {
      provide: Cache,
      useFactory: (environment: Environment) =>
        createCache({
          namespace: "cache",
          redis: { url: environment.REDIS_CACHE_URL },
          l1: { maxBytes: L1_MAX_BYTES },
        }),
      inject: [ENVIRONMENT],
    },
  ],
  exports: [Cache],
})
export class CacheModule implements OnApplicationShutdown {
  constructor(private readonly cache: Cache) {}

  onApplicationShutdown() {
    this.cache.disconnect();
  }
}
