-- migrate:up
CREATE TABLE IF NOT EXISTS error_events_spike (
  project_id  String,
  minute      DateTime('UTC'),
  fingerprint String,
  environment LowCardinality(String),
  cnt         SimpleAggregateFunction(sum, UInt64)
) ENGINE = AggregatingMergeTree
PARTITION BY toDate(minute)
ORDER BY (project_id, minute, fingerprint, environment)
TTL minute + toIntervalDay(7)
SETTINGS non_replicated_deduplication_window = 1000, ttl_only_drop_parts = 1, materialize_ttl_recalculate_only = 1,
  default_compression_codec = 'ZSTD(1)';

-- migrate:down
