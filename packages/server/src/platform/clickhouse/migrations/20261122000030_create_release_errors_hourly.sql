-- migrate:up
CREATE TABLE IF NOT EXISTS release_errors_hourly (
  project_id  String,
  version     String,
  environment LowCardinality(String),
  hour        DateTime('UTC'),
  fingerprint String,
  cnt         SimpleAggregateFunction(sum, UInt64),
  first_seen  SimpleAggregateFunction(min, DateTime64(6, 'UTC')),
  last_seen   SimpleAggregateFunction(max, DateTime64(6, 'UTC')),
  users_state AggregateFunction(uniqCombined(12), String),
  PROJECTION by_fingerprint (
    SELECT project_id, fingerprint, version, min(first_seen), max(last_seen)
    GROUP BY project_id, fingerprint, version
  )
) ENGINE = AggregatingMergeTree
PARTITION BY toMonday(hour)
ORDER BY (project_id, version, environment, hour, fingerprint)
TTL hour + toIntervalDay(180)
SETTINGS ttl_only_drop_parts = 1, materialize_ttl_recalculate_only = 1, non_replicated_deduplication_window = 1000,
  lightweight_mutation_projection_mode = 'rebuild', deduplicate_merge_projection_mode = 'rebuild',
  default_compression_codec = 'ZSTD(1)';

-- migrate:down
