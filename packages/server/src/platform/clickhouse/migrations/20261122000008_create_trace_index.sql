-- migrate:up
CREATE TABLE IF NOT EXISTS trace_index (
  project_id String,
  trace_id   String,
  day        Date,
  first_seen SimpleAggregateFunction(min, DateTime64(6, 'UTC')),
  last_seen  SimpleAggregateFunction(max, DateTime64(6, 'UTC'))
) ENGINE = AggregatingMergeTree
PARTITION BY toMonday(day)
ORDER BY (project_id, trace_id, day)
TTL day + toIntervalDay(180)
SETTINGS ttl_only_drop_parts = 1, materialize_ttl_recalculate_only = 1, non_replicated_deduplication_window = 1000,
  default_compression_codec = 'ZSTD(1)';

-- migrate:down
