-- migrate:up
CREATE TABLE IF NOT EXISTS error_groups (
  project_id        String,
  fingerprint       String,
  group_id          String,
  status            LowCardinality(String),
  status_changed_at DateTime64(6, 'UTC'),
  first_seen        DateTime64(6, 'UTC'),
  type              String,
  message           String CODEC(ZSTD),
  culprit           String DEFAULT '',
  level             LowCardinality(String),
  platform          LowCardinality(String),
  handled           Enum8('unknown' = 0, 'unhandled' = 1, 'handled' = 2) DEFAULT 'unknown',
  revision          UInt64
) ENGINE = ReplacingMergeTree(revision)
ORDER BY (project_id, fingerprint)
SETTINGS default_compression_codec = 'ZSTD(1)';

-- migrate:down
