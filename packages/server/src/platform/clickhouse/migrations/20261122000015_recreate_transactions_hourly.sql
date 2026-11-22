-- migrate:up
CREATE TABLE IF NOT EXISTS transactions_hourly (
  project_id     String,
  platform       LowCardinality(String),
  hour           DateTime('UTC'),
  transaction    String,
  op             LowCardinality(String),
  environment    LowCardinality(String),
  total          SimpleAggregateFunction(sum, UInt64),
  failures       SimpleAggregateFunction(sum, UInt64),
  duration_sum   SimpleAggregateFunction(sum, UInt64),
  duration_max   SimpleAggregateFunction(max, UInt64),
  duration_state AggregateFunction(quantilesTDigest(0.5, 0.75, 0.95, 0.99), UInt64),
  users_state    AggregateFunction(uniqCombined(12), String),
  last_seen      SimpleAggregateFunction(max, DateTime64(6, 'UTC'))
) ENGINE = AggregatingMergeTree
PARTITION BY toMonday(hour)
ORDER BY (project_id, platform, hour, transaction, op, environment)
TTL hour + toIntervalDay(180)
SETTINGS ttl_only_drop_parts = 1, materialize_ttl_recalculate_only = 1, non_replicated_deduplication_window = 1000,
  default_compression_codec = 'ZSTD(1)';

-- migrate:down
