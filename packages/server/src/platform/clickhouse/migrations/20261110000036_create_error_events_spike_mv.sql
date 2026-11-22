-- migrate:up
CREATE MATERIALIZED VIEW IF NOT EXISTS error_events_spike_mv TO error_events_spike AS
SELECT project_id, toStartOfMinute(timestamp) AS minute, fingerprint, environment, count() AS cnt
FROM error_events
GROUP BY project_id, minute, fingerprint, environment;

-- migrate:down
