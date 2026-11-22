-- migrate:up
CREATE TABLE IF NOT EXISTS environments_daily (
  project_id  String,
  day         Date,
  environment LowCardinality(String),
  signal      LowCardinality(String),
  events      UInt64
) ENGINE = SummingMergeTree
PARTITION BY toMonday(day)
ORDER BY (project_id, day, environment, signal)
TTL day + toIntervalDay(180)
SETTINGS ttl_only_drop_parts = 1, materialize_ttl_recalculate_only = 1, non_replicated_deduplication_window = 1000;

-- migrate:down
