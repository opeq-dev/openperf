-- migrate:up
CREATE MATERIALIZED VIEW IF NOT EXISTS environments_daily_spans_mv TO environments_daily AS
SELECT project_id, toDate(start_time) AS day, environment, 'spans' AS signal, count() AS events
FROM spans
WHERE environment != ''
GROUP BY project_id, day, environment;

-- migrate:down
