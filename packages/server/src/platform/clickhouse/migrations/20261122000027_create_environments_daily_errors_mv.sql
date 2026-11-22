-- migrate:up
CREATE MATERIALIZED VIEW IF NOT EXISTS environments_daily_errors_mv TO environments_daily AS
SELECT project_id, toDate(timestamp) AS day, environment, 'errors' AS signal, count() AS events
FROM error_events
WHERE environment != ''
GROUP BY project_id, day, environment;

-- migrate:down
