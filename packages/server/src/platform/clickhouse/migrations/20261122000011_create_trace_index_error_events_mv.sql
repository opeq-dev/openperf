-- migrate:up
CREATE MATERIALIZED VIEW IF NOT EXISTS trace_index_error_events_mv TO trace_index AS
SELECT project_id, trace_id, toDate(timestamp) AS day,
  min(timestamp) AS first_seen,
  max(timestamp) AS last_seen
FROM error_events
WHERE trace_id != ''
GROUP BY project_id, trace_id, day;

-- migrate:down
