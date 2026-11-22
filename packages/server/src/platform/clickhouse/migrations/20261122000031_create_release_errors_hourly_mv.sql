-- migrate:up
CREATE MATERIALIZED VIEW IF NOT EXISTS release_errors_hourly_mv TO release_errors_hourly AS
SELECT project_id, version, environment, toStartOfHour(timestamp) AS hour, fingerprint,
  count() AS cnt,
  min(timestamp) AS first_seen,
  max(timestamp) AS last_seen,
  uniqCombinedStateIf(12)(user_id, user_id != '') AS users_state
FROM error_events
WHERE version != ''
GROUP BY project_id, version, environment, hour, fingerprint;

-- migrate:down
