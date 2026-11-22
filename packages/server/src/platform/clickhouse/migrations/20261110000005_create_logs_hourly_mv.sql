-- migrate:up
CREATE MATERIALIZED VIEW IF NOT EXISTS logs_hourly_mv TO logs_hourly AS
SELECT project_id, toStartOfHour(timestamp) AS hour, environment, service_name,
  countIf(severity = 'trace') AS trace,
  countIf(severity = 'debug') AS debug,
  countIf(severity = 'info') AS info,
  countIf(severity = 'warn') AS warn,
  countIf(severity = 'error') AS error,
  countIf(severity = 'fatal') AS fatal
FROM logs
GROUP BY project_id, hour, environment, service_name;

-- migrate:down
