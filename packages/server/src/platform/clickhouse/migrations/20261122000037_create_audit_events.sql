-- migrate:up
CREATE TABLE IF NOT EXISTS audit_events (
  organization_id   String,
  occurred_at       DateTime64(3, 'UTC') CODEC(DoubleDelta, ZSTD),
  id                String,
  project_id        String DEFAULT '',
  actor_type        LowCardinality(String),
  actor_id          String,
  actor_label       String DEFAULT '',
  oauth_client_id   String DEFAULT '',
  oauth_client_name String DEFAULT '',
  source            LowCardinality(String),
  action            LowCardinality(String),
  target_type       LowCardinality(String) DEFAULT '',
  target_id         String DEFAULT '',
  target_label      String DEFAULT '',
  outcome           LowCardinality(String),
  error_code        LowCardinality(String) DEFAULT '',
  duration_ms       Nullable(UInt32),
  ip                String DEFAULT '',
  user_agent        String DEFAULT '',
  request_id        String DEFAULT '',
  details           String DEFAULT '{}' CODEC(ZSTD),
  INDEX actor_id_idx actor_id TYPE bloom_filter(0.01) GRANULARITY 1,
  INDEX target_id_idx target_id TYPE bloom_filter(0.01) GRANULARITY 1
) ENGINE = MergeTree
PARTITION BY toYYYYMM(occurred_at)
ORDER BY (organization_id, occurred_at, id)
TTL toDateTime(occurred_at) + toIntervalDay(90)
SETTINGS ttl_only_drop_parts = 1, non_replicated_deduplication_window = 1000;

-- migrate:down
