-- migrate:up
CREATE MATERIALIZED VIEW IF NOT EXISTS span_ops_hourly_mv TO span_ops_hourly AS
SELECT project_id, platform, toStartOfHour(start_time) AS hour, segment_transaction, segment_op, environment, op,
  count() AS total,
  sum(duration_ns) AS duration_sum,
  quantileTDigestState(0.95)(duration_ns) AS duration_state
FROM spans
WHERE NOT is_transaction AND op NOT IN ('web.vitals', 'browser.exception')
GROUP BY project_id, platform, hour, segment_transaction, segment_op, environment, op;

-- migrate:down
