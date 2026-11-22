-- migrate:up
CREATE MATERIALIZED VIEW IF NOT EXISTS dependency_hourly_mv TO dependency_hourly AS
SELECT project_id, category, platform, toStartOfHour(start_time) AS hour, environment,
  description, db_system, server_address,
  count() AS total,
  countIf(status = 'error') AS failures,
  sum(duration_ns) AS duration_sum,
  max(duration_ns) AS duration_max,
  maxIf(start_time, status = 'error') AS last_failure,
  countIf(http_status_code >= 200 AND http_status_code < 300) AS status_2xx,
  countIf(http_status_code >= 300 AND http_status_code < 400) AS status_3xx,
  countIf(http_status_code >= 400 AND http_status_code < 500) AS status_4xx,
  countIf(http_status_code >= 500) AS status_5xx,
  quantileTDigestState(0.95)(duration_ns) AS duration_state,
  uniqCombinedStateIf(12)(trace_id, segment_id, segment_id != '') AS segments_state
FROM spans
WHERE category IN ('db', 'http')
GROUP BY project_id, category, platform, hour, environment, description, db_system, server_address;

-- migrate:down
