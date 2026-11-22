-- migrate:up
CREATE TABLE IF NOT EXISTS browser_pages_hourly (
  project_id      String,
  hour            DateTime('UTC'),
  environment     LowCardinality(String),
  transaction     String,
  page_views      SimpleAggregateFunction(sum, UInt64),
  users_state     AggregateFunction(uniqCombined(12), String),
  page_load_state AggregateFunction(quantileTDigest(0.75), UInt64),
  last_seen       SimpleAggregateFunction(max, DateTime64(6, 'UTC')),
  lcp_count SimpleAggregateFunction(sum, UInt64),
  lcp_good  SimpleAggregateFunction(sum, UInt64),
  lcp_fair  SimpleAggregateFunction(sum, UInt64),
  lcp_poor  SimpleAggregateFunction(sum, UInt64),
  lcp_state AggregateFunction(quantileTDigest(0.75), Float64),
  fcp_count SimpleAggregateFunction(sum, UInt64),
  fcp_good  SimpleAggregateFunction(sum, UInt64),
  fcp_fair  SimpleAggregateFunction(sum, UInt64),
  fcp_poor  SimpleAggregateFunction(sum, UInt64),
  fcp_state AggregateFunction(quantileTDigest(0.75), Float64),
  cls_count SimpleAggregateFunction(sum, UInt64),
  cls_good  SimpleAggregateFunction(sum, UInt64),
  cls_fair  SimpleAggregateFunction(sum, UInt64),
  cls_poor  SimpleAggregateFunction(sum, UInt64),
  cls_state AggregateFunction(quantileTDigest(0.75), Float64),
  inp_count SimpleAggregateFunction(sum, UInt64),
  inp_good  SimpleAggregateFunction(sum, UInt64),
  inp_fair  SimpleAggregateFunction(sum, UInt64),
  inp_poor  SimpleAggregateFunction(sum, UInt64),
  inp_state AggregateFunction(quantileTDigest(0.75), Float64),
  ttfb_count SimpleAggregateFunction(sum, UInt64),
  ttfb_good  SimpleAggregateFunction(sum, UInt64),
  ttfb_fair  SimpleAggregateFunction(sum, UInt64),
  ttfb_poor  SimpleAggregateFunction(sum, UInt64),
  ttfb_state AggregateFunction(quantileTDigest(0.75), Float64)
) ENGINE = AggregatingMergeTree
PARTITION BY toMonday(hour)
ORDER BY (project_id, hour, environment, transaction)
TTL hour + toIntervalDay(180)
SETTINGS ttl_only_drop_parts = 1, materialize_ttl_recalculate_only = 1, non_replicated_deduplication_window = 1000,
  default_compression_codec = 'ZSTD(1)';

-- migrate:down
