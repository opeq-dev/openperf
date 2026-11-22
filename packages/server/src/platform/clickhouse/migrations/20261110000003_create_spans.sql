-- migrate:up
CREATE TABLE IF NOT EXISTS spans (
  project_id          String,
  trace_id            String,
  span_id             String,
  parent_span_id      String DEFAULT '',
  segment_id          String DEFAULT '',
  segment_transaction String DEFAULT '',
  segment_op          LowCardinality(String) DEFAULT '',
  is_root             Bool,
  is_transaction      Bool,
  transaction         String DEFAULT '',
  name                String,
  op                  LowCardinality(String),
  category            LowCardinality(String) DEFAULT '',
  description         String DEFAULT '' CODEC(ZSTD),
  server_address      LowCardinality(String) DEFAULT '',
  kind                LowCardinality(String),
  status              LowCardinality(String),
  status_message      String DEFAULT '',
  start_time          DateTime64(6, 'UTC') CODEC(DoubleDelta, ZSTD),
  end_time            DateTime64(6, 'UTC') CODEC(DoubleDelta, ZSTD),
  duration_ns         UInt64 CODEC(T64, ZSTD),
  environment         LowCardinality(String),
  service_name        LowCardinality(String),
  platform            LowCardinality(String),
  http_method         LowCardinality(String) DEFAULT '',
  http_route          String DEFAULT '',
  http_status_code    UInt16 DEFAULT 0,
  db_system           LowCardinality(String) DEFAULT '',
  url_path            String DEFAULT '',
  user_id             String DEFAULT '',
  measurements        Map(String, Float64) CODEC(ZSTD),
  attributes          Map(String, String) CODEC(ZSTD),
  events              String DEFAULT '' CODEC(ZSTD),
  resource_attributes Map(String, String) CODEC(ZSTD),
  version             String MATERIALIZED resource_attributes['service.version'],
  INDEX trace_id_idx trace_id TYPE bloom_filter(0.01) GRANULARITY 1
) ENGINE = MergeTree
PARTITION BY toMonday(start_time)
ORDER BY (project_id, start_time, trace_id, span_id)
TTL start_time + toIntervalDay(180)
SETTINGS non_replicated_deduplication_window = 1000, ttl_only_drop_parts = 1, materialize_ttl_recalculate_only = 1;

-- migrate:down
