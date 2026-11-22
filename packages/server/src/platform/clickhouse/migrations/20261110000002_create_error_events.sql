-- migrate:up
CREATE TABLE IF NOT EXISTS error_events (
  project_id          String,
  id                  String,
  fingerprint         String,
  timestamp           DateTime64(6, 'UTC') CODEC(DoubleDelta, ZSTD),
  environment         LowCardinality(String),
  service_name        LowCardinality(String),
  platform            LowCardinality(String),
  level               LowCardinality(String),
  handled             Enum8('unknown' = 0, 'unhandled' = 1, 'handled' = 2) DEFAULT 'unknown',
  type                String,
  message             String CODEC(ZSTD),
  culprit             String DEFAULT '',
  stack               String DEFAULT '' CODEC(ZSTD),
  raw_stack           String DEFAULT '' CODEC(ZSTD),
  transaction         String DEFAULT '',
  trace_id            String DEFAULT '',
  span_id             String DEFAULT '',
  user_id             String DEFAULT '',
  attributes          Map(String, String) CODEC(ZSTD),
  resource_attributes Map(String, String) CODEC(ZSTD),
  breadcrumbs         String DEFAULT '' CODEC(ZSTD),
  version             String MATERIALIZED resource_attributes['service.version'],
  INDEX trace_id_idx trace_id TYPE bloom_filter(0.01) GRANULARITY 1
) ENGINE = MergeTree
PARTITION BY toMonday(timestamp)
ORDER BY (project_id, fingerprint, timestamp, id)
TTL timestamp + toIntervalDay(180)
SETTINGS non_replicated_deduplication_window = 1000, ttl_only_drop_parts = 1, materialize_ttl_recalculate_only = 1;

-- migrate:down
