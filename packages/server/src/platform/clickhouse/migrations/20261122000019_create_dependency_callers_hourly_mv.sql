-- migrate:up
CREATE MATERIALIZED VIEW IF NOT EXISTS dependency_callers_hourly_mv TO dependency_callers_hourly AS
SELECT project_id, category, platform, toStartOfHour(start_time) AS hour,
  segment_transaction, segment_op, environment, description, db_system, server_address,
  count() AS total,
  countIf(status = 'error') AS failures,
  sum(duration_ns) AS duration_sum,
  countIf(http_status_code >= 400 AND http_status_code < 500) AS status_4xx,
  countIf(http_status_code >= 500) AS status_5xx,
  quantileTDigestState(0.95)(duration_ns) AS duration_state,
  uniqCombinedState(12)(trace_id, segment_id) AS segments_state
FROM spans
WHERE category IN ('db', 'http') AND segment_id != ''
GROUP BY project_id, category, platform, hour, segment_transaction, segment_op, environment,
  description, db_system, server_address;

-- migrate:down
