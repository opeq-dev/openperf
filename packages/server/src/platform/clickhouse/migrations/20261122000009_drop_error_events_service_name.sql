-- migrate:up
ALTER TABLE error_events DROP COLUMN IF EXISTS service_name;

-- migrate:down
