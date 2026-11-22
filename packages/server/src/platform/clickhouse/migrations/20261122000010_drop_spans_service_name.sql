-- migrate:up
ALTER TABLE spans DROP COLUMN IF EXISTS service_name;

-- migrate:down
