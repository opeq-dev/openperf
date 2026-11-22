-- migrate:up
CREATE MATERIALIZED VIEW IF NOT EXISTS traces_daily_mv TO traces_daily AS
SELECT project_id, toDate(start_time) AS day, trace_id,
  min(start_time) AS first_start,
  max(end_time) AS last_end,
  count() AS span_count,
  countIf(status = 'error') AS error_count,
  max(toUInt8(is_root)) AS has_root,
  maxIf(tuple(transaction, name, op, service_name, status, environment, platform), is_root) AS root,
  argMinState(tuple(transaction, name, op, service_name, status, environment, platform), start_time) AS first,
  groupUniqArray(service_name) AS services,
  groupUniqArray(environment) AS environments,
  groupUniqArray(platform) AS platforms,
  groupUniqArrayArray(if(is_root, [transaction, name], [])) AS names
FROM spans
GROUP BY project_id, day, trace_id;

-- migrate:down
