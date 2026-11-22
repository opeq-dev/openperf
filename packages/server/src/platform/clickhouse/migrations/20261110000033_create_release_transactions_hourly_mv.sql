-- migrate:up
CREATE MATERIALIZED VIEW IF NOT EXISTS release_transactions_hourly_mv TO release_transactions_hourly AS
SELECT project_id, version, environment, toStartOfHour(start_time) AS hour, platform,
  countState() AS cnt_state,
  countIfState(status = 'error') AS err_state,
  quantilesTDigestState(0.5, 0.95)(duration_ns) AS dur_state,
  uniqCombinedStateIf(12)(user_id, user_id != '') AS users_state,
  min(start_time) AS first_seen,
  max(start_time) AS last_seen
FROM spans
WHERE is_transaction AND version != ''
GROUP BY project_id, version, environment, hour, platform;

-- migrate:down
