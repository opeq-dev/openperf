-- migrate:up
CREATE TABLE IF NOT EXISTS logs_hourly (
  project_id   String,
  hour         DateTime('UTC'),
  environment  LowCardinality(String),
  trace        UInt64,
  debug        UInt64,
  info         UInt64,
  warn         UInt64,
  error        UInt64,
  fatal        UInt64
) ENGINE = SummingMergeTree
PARTITION BY toMonday(hour)
ORDER BY (project_id, hour, environment)
TTL hour + toIntervalDay(180)
SETTINGS ttl_only_drop_parts = 1, materialize_ttl_recalculate_only = 1, non_replicated_deduplication_window = 1000,
  default_compression_codec = 'ZSTD(1)';

-- migrate:down
