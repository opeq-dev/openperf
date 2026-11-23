-- migrate:up
ALTER TABLE error_events
  ADD COLUMN IF NOT EXISTS session_id String MATERIALIZED attributes['session.id'],
  ADD INDEX IF NOT EXISTS session_id_idx session_id TYPE bloom_filter(0.01) GRANULARITY 1;

-- migrate:down
