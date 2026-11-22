-- migrate:up
ALTER TABLE logs DROP COLUMN IF EXISTS service_name;

-- migrate:down
