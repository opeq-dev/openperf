-- migrate:up
CREATE TABLE IF NOT EXISTS span_ops_hourly (
  project_id          String,
  platform            LowCardinality(String),
  hour                DateTime('UTC'),
  segment_transaction String,
  segment_op          LowCardinality(String),
  environment         LowCardinality(String),
  op                  LowCardinality(String),
  total               SimpleAggregateFunction(sum, UInt64),
  duration_sum        SimpleAggregateFunction(sum, UInt64),
  duration_state      AggregateFunction(quantileTDigest(0.95), UInt64)
) ENGINE = AggregatingMergeTree
PARTITION BY toMonday(hour)
ORDER BY (project_id, platform, hour, segment_transaction, segment_op, environment, op)
TTL hour + toIntervalDay(180)
SETTINGS ttl_only_drop_parts = 1, materialize_ttl_recalculate_only = 1, non_replicated_deduplication_window = 1000,
  default_compression_codec = 'ZSTD(1)';

-- migrate:down
