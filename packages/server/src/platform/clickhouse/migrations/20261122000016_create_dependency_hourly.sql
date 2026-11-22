-- migrate:up
CREATE TABLE IF NOT EXISTS dependency_hourly (
  project_id     String,
  category       LowCardinality(String),
  platform       LowCardinality(String),
  hour           DateTime('UTC'),
  environment    LowCardinality(String),
  description    String,
  db_system      LowCardinality(String),
  server_address LowCardinality(String),
  total          SimpleAggregateFunction(sum, UInt64),
  failures       SimpleAggregateFunction(sum, UInt64),
  duration_sum   SimpleAggregateFunction(sum, UInt64),
  duration_max   SimpleAggregateFunction(max, UInt64),
  last_failure   SimpleAggregateFunction(max, DateTime64(6, 'UTC')),
  status_2xx     SimpleAggregateFunction(sum, UInt64),
  status_3xx     SimpleAggregateFunction(sum, UInt64),
  status_4xx     SimpleAggregateFunction(sum, UInt64),
  status_5xx     SimpleAggregateFunction(sum, UInt64),
  duration_state AggregateFunction(quantileTDigest(0.95), UInt64),
  segments_state AggregateFunction(uniqCombined(12), String, String)
) ENGINE = AggregatingMergeTree
PARTITION BY toMonday(hour)
ORDER BY (project_id, category, platform, hour, environment, description, db_system, server_address)
TTL hour + toIntervalDay(180)
SETTINGS ttl_only_drop_parts = 1, materialize_ttl_recalculate_only = 1, non_replicated_deduplication_window = 1000,
  default_compression_codec = 'ZSTD(1)';

-- migrate:down
