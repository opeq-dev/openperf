-- migrate:up
CREATE TABLE IF NOT EXISTS traces_daily (
  project_id   String,
  day          Date,
  trace_id     String,
  first_start  SimpleAggregateFunction(min, DateTime64(6, 'UTC')),
  last_end     SimpleAggregateFunction(max, DateTime64(6, 'UTC')),
  span_count   SimpleAggregateFunction(sum, UInt64),
  error_count  SimpleAggregateFunction(sum, UInt64),
  has_root     SimpleAggregateFunction(max, UInt8),
  root         SimpleAggregateFunction(max, Tuple(
    transaction String,
    name String,
    op String,
    service_name String,
    status String,
    environment String,
    platform String
  )),
  first        AggregateFunction(argMin, Tuple(
    transaction String,
    name String,
    op String,
    service_name String,
    status String,
    environment String,
    platform String
  ), DateTime64(6, 'UTC')),
  services     SimpleAggregateFunction(groupUniqArrayArray, Array(String)),
  environments SimpleAggregateFunction(groupUniqArrayArray, Array(String)),
  platforms    SimpleAggregateFunction(groupUniqArrayArray, Array(String)),
  names        SimpleAggregateFunction(groupUniqArrayArray, Array(String))
) ENGINE = AggregatingMergeTree
PARTITION BY toMonday(day)
ORDER BY (project_id, day, trace_id)
TTL day + toIntervalDay(180)
SETTINGS ttl_only_drop_parts = 1, materialize_ttl_recalculate_only = 1, non_replicated_deduplication_window = 1000;

-- migrate:down
