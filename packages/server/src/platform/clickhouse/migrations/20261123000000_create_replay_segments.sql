-- migrate:up
CREATE TABLE IF NOT EXISTS replay_segments (
  project_id      String,
  session_id      String,
  segment         UInt32,
  started_at      DateTime64(3, 'UTC') CODEC(DoubleDelta, ZSTD),
  ended_at        DateTime64(3, 'UTC') CODEC(DoubleDelta, ZSTD),
  storage_key     String,
  size_bytes      UInt32,
  url             String,
  clicks          UInt32,
  errors          UInt32,
  active_ms       UInt32,
  environment     LowCardinality(String),
  version         LowCardinality(String),
  user_id         String,
  user_name       String,
  user_email      String,
  user_avatar     String,
  user_url        String,
  browser_name    LowCardinality(String),
  browser_version LowCardinality(String),
  os_name         LowCardinality(String),
  viewport_width  UInt16,
  viewport_height UInt16
) ENGINE = MergeTree
PARTITION BY toMonday(started_at)
ORDER BY (project_id, session_id, segment)
TTL toDateTime(started_at) + toIntervalDay(30)
SETTINGS non_replicated_deduplication_window = 1000, ttl_only_drop_parts = 1, materialize_ttl_recalculate_only = 1,
  default_compression_codec = 'ZSTD(1)';

-- migrate:down
