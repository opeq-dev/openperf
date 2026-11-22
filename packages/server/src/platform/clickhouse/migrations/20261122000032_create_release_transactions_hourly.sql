-- migrate:up
CREATE TABLE IF NOT EXISTS release_transactions_hourly (
  project_id  String,
  version     String,
  environment LowCardinality(String),
  hour        DateTime('UTC'),
  platform    LowCardinality(String),
  cnt_state   AggregateFunction(count),
  err_state   AggregateFunction(countIf, UInt8),
  dur_state   AggregateFunction(quantilesTDigest(0.5, 0.95), UInt64),
  users_state AggregateFunction(uniqCombined(12), String),
  first_seen  SimpleAggregateFunction(min, DateTime64(6, 'UTC')),
  last_seen   SimpleAggregateFunction(max, DateTime64(6, 'UTC'))
) ENGINE = AggregatingMergeTree
PARTITION BY toMonday(hour)
ORDER BY (project_id, version, environment, hour, platform)
TTL hour + toIntervalDay(180)
SETTINGS ttl_only_drop_parts = 1, materialize_ttl_recalculate_only = 1, non_replicated_deduplication_window = 1000,
  default_compression_codec = 'ZSTD(1)';

-- migrate:down
