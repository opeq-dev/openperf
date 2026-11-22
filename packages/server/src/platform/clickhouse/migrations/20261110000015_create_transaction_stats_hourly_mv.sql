-- migrate:up
CREATE MATERIALIZED VIEW IF NOT EXISTS transaction_stats_hourly_mv TO transaction_stats_hourly AS
SELECT project_id, platform, toStartOfHour(start_time) AS hour, environment,
  count() AS total,
  countIf(status = 'error') AS failures,
  countIf(status != 'error' AND duration_ns <= 500000000) AS satisfied,
  countIf(status != 'error' AND duration_ns > 500000000 AND duration_ns <= 2000000000) AS tolerating,
  countIf(http_status_code BETWEEN 200 AND 299) AS status_2xx,
  countIf(http_status_code BETWEEN 300 AND 399) AS status_3xx,
  countIf(http_status_code BETWEEN 400 AND 499) AS status_4xx,
  countIf(http_status_code >= 500) AS status_5xx,
  countIf(http_status_code < 200) AS status_other,
  quantilesTDigestState(0.5, 0.75, 0.95, 0.99)(duration_ns) AS duration_state
FROM spans
WHERE is_transaction
GROUP BY project_id, platform, hour, environment;

-- migrate:down
