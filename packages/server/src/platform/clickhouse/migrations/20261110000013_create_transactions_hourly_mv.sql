-- migrate:up
CREATE MATERIALIZED VIEW IF NOT EXISTS transactions_hourly_mv TO transactions_hourly AS
SELECT project_id, platform, toStartOfHour(start_time) AS hour, transaction, op, environment, service_name,
  count() AS total,
  countIf(status = 'error') AS failures,
  sum(duration_ns) AS duration_sum,
  max(duration_ns) AS duration_max,
  quantilesTDigestState(0.5, 0.75, 0.95, 0.99)(duration_ns) AS duration_state,
  uniqCombinedStateIf(12)(user_id, user_id != '') AS users_state,
  max(start_time) AS last_seen
FROM spans
WHERE is_transaction AND transaction != ''
GROUP BY project_id, platform, hour, transaction, op, environment, service_name;

-- migrate:down
