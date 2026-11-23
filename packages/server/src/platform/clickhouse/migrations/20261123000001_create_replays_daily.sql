-- migrate:up
CREATE TABLE IF NOT EXISTS replays_daily (
  project_id  String,
  day         Date,
  session_id  String,
  first_start SimpleAggregateFunction(min, DateTime64(3, 'UTC')),
  last_end    SimpleAggregateFunction(max, DateTime64(3, 'UTC')),
  segments    SimpleAggregateFunction(sum, UInt64),
  size_bytes  SimpleAggregateFunction(sum, UInt64),
  clicks      SimpleAggregateFunction(sum, UInt64),
  errors      SimpleAggregateFunction(sum, UInt64),
  active_ms   SimpleAggregateFunction(sum, UInt64),
  entry       AggregateFunction(argMin, Tuple(
    url String,
    environment String,
    version String,
    browser_name String,
    browser_version String,
    os_name String,
    viewport_width UInt16,
    viewport_height UInt16
  ), UInt32),
  user        AggregateFunction(argMax, Tuple(
    user_id String,
    user_name String,
    user_email String,
    user_avatar String,
    user_url String
  ), UInt32)
) ENGINE = AggregatingMergeTree
PARTITION BY toMonday(day)
ORDER BY (project_id, day, session_id)
TTL day + toIntervalDay(30)
SETTINGS ttl_only_drop_parts = 1, materialize_ttl_recalculate_only = 1, non_replicated_deduplication_window = 1000,
  default_compression_codec = 'ZSTD(1)';

-- migrate:down
