-- migrate:up
CREATE MATERIALIZED VIEW IF NOT EXISTS environments_daily_logs_mv TO environments_daily AS
SELECT project_id, toDate(timestamp) AS day, environment, 'logs' AS signal, count() AS events
FROM logs
WHERE environment != ''
GROUP BY project_id, day, environment;

-- migrate:down
