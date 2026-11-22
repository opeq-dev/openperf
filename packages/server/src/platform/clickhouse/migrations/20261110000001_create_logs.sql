-- migrate:up
CREATE TABLE IF NOT EXISTS logs (
  project_id          String,
  id                  String,
  timestamp           DateTime64(6, 'UTC') CODEC(DoubleDelta, ZSTD),
  observed_at         DateTime64(6, 'UTC') CODEC(DoubleDelta, ZSTD),
  severity            LowCardinality(String),
  severity_number     UInt8,
  body                String CODEC(ZSTD),
  environment         LowCardinality(String),
  service_name        LowCardinality(String),
  platform            LowCardinality(String),
  trace_id            String DEFAULT '',
  span_id             String DEFAULT '',
  scope_name          LowCardinality(String) DEFAULT '',
  attributes          Map(String, String) CODEC(ZSTD),
  resource_attributes Map(String, String) CODEC(ZSTD),
  INDEX trace_id_idx trace_id TYPE bloom_filter(0.01) GRANULARITY 1,
  INDEX body_idx body TYPE text(tokenizer = splitByNonAlpha, preprocessor = lower(body))
) ENGINE = MergeTree
PARTITION BY toMonday(timestamp)
ORDER BY (project_id, timestamp, id)
TTL timestamp + toIntervalDay(180)
SETTINGS non_replicated_deduplication_window = 1000, ttl_only_drop_parts = 1, materialize_ttl_recalculate_only = 1;

-- migrate:down
