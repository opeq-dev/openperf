-- migrate:up
CREATE MATERIALIZED VIEW IF NOT EXISTS trace_index_spans_mv TO trace_index AS
SELECT project_id, trace_id, toDate(start_time) AS day,
  min(start_time) AS first_seen,
  max(start_time) AS last_seen
FROM spans
WHERE trace_id != ''
GROUP BY project_id, trace_id, day;

-- migrate:down
