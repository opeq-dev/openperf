import { ClickhouseConnection, getClickhouseConfig } from "@openperf/server/clickhouse";
import { handleShutdown } from "@openperf/server/health";
import { ERROR_INTAKE_TABLE, IngestPipeline } from "@openperf/server/ingest";
import { REPLAY_SEGMENTS_TABLE } from "@openperf/server/replays";
import { RedisClient } from "bun";

import { IDEMPOTENCY_WINDOW_MS } from "../config/constants";
import { environment } from "../config/environment";

export const startExporter = () => {
  const redis = new RedisClient(environment.REDIS_STATE_URL);
  const clickhouse = new ClickhouseConnection(getClickhouseConfig(environment));
  const pipeline = new IngestPipeline({
    connection: clickhouse,
    redis,
    journalDir: environment.INGEST_JOURNAL_DIR,
    journalMaxBytes: environment.INGEST_JOURNAL_MAX_BYTES,
    projectBytesPerMinute: 0,
    idempotencyWindowMs: IDEMPOTENCY_WINDOW_MS,
  });

  pipeline.registerExport("logs");
  pipeline.registerExport("spans");
  pipeline.registerExport(REPLAY_SEGMENTS_TABLE, { deduplicate: false });
  pipeline.registerQueuedExport(ERROR_INTAKE_TABLE);
  pipeline.startExporter();

  handleShutdown({
    stop: async () => {
      await pipeline.stop();
      await clickhouse.close();
      redis.close();
    },
  });
};
