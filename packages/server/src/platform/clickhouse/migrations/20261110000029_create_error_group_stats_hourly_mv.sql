-- migrate:up
CREATE MATERIALIZED VIEW IF NOT EXISTS error_group_stats_hourly_mv TO error_group_stats_hourly AS
SELECT project_id, toStartOfHour(timestamp) AS hour, fingerprint, environment, service_name, version,
  count() AS cnt,
  uniqCombinedStateIf(12)(user_id, user_id != '') AS users_state,
  min(timestamp) AS first_seen,
  max(timestamp) AS last_seen
FROM error_events
GROUP BY project_id, hour, fingerprint, environment, service_name, version;

-- migrate:down
