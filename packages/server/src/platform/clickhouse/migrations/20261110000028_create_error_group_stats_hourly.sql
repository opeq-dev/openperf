-- migrate:up
CREATE TABLE IF NOT EXISTS error_group_stats_hourly (
  project_id   String,
  hour         DateTime('UTC'),
  fingerprint  String,
  environment  LowCardinality(String),
  service_name LowCardinality(String),
  version      String,
  cnt          SimpleAggregateFunction(sum, UInt64),
  users_state  AggregateFunction(uniqCombined(12), String),
  first_seen   SimpleAggregateFunction(min, DateTime64(6, 'UTC')),
  last_seen    SimpleAggregateFunction(max, DateTime64(6, 'UTC')),
  PROJECTION by_fingerprint (
    SELECT * ORDER BY (project_id, fingerprint, hour)
  )
) ENGINE = AggregatingMergeTree
PARTITION BY toMonday(hour)
ORDER BY (project_id, hour, fingerprint, environment, service_name, version)
TTL hour + toIntervalDay(180)
SETTINGS ttl_only_drop_parts = 1, materialize_ttl_recalculate_only = 1, non_replicated_deduplication_window = 1000,
  lightweight_mutation_projection_mode = 'rebuild', deduplicate_merge_projection_mode = 'rebuild';

-- migrate:down
