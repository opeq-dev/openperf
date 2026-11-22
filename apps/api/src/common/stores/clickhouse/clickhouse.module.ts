import { Module } from "@nestjs/common";
import { Cache } from "@openperf/server/cache";
import { ReadCache, type TelemetryContext } from "@openperf/server/clickhouse";

import { CacheModule } from "../cache";
import { ClickhouseConnection } from "./clickhouse-connection";
import { TELEMETRY_CONTEXT } from "./constants";

@Module({
  imports: [CacheModule],
  providers: [
    ClickhouseConnection,
    {
      provide: ReadCache,
      useFactory: (cache: Cache, clickhouse: ClickhouseConnection) =>
        new ReadCache({ cache, clickhouse }),
      inject: [Cache, ClickhouseConnection],
    },
    {
      provide: TELEMETRY_CONTEXT,
      useFactory: (cache: ReadCache, clickhouse: ClickhouseConnection): TelemetryContext => ({
        cache,
        clickhouse,
      }),
      inject: [ReadCache, ClickhouseConnection],
    },
  ],
  exports: [ClickhouseConnection, ReadCache, TELEMETRY_CONTEXT],
})
export class ClickhouseModule {}
