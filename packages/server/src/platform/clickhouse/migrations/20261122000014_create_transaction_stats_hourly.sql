-- migrate:up
CREATE TABLE IF NOT EXISTS transaction_stats_hourly (
  project_id     String,
  platform       LowCardinality(String),
  hour           DateTime('UTC'),
  environment    LowCardinality(String),
  total          SimpleAggregateFunction(sum, UInt64),
  failures       SimpleAggregateFunction(sum, UInt64),
  satisfied      SimpleAggregateFunction(sum, UInt64),
  tolerating     SimpleAggregateFunction(sum, UInt64),
  status_2xx     SimpleAggregateFunction(sum, UInt64),
  status_3xx     SimpleAggregateFunction(sum, UInt64),
  status_4xx     SimpleAggregateFunction(sum, UInt64),
  status_5xx     SimpleAggregateFunction(sum, UInt64),
  status_other   SimpleAggregateFunction(sum, UInt64),
  duration_state AggregateFunction(quantilesTDigest(0.5, 0.75, 0.95, 0.99), UInt64)
) ENGINE = AggregatingMergeTree
PARTITION BY toMonday(hour)
ORDER BY (project_id, platform, hour, environment)
TTL hour + toIntervalDay(180)
SETTINGS ttl_only_drop_parts = 1, materialize_ttl_recalculate_only = 1, non_replicated_deduplication_window = 1000,
  default_compression_codec = 'ZSTD(1)';

-- migrate:down
