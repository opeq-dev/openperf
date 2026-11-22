-- migrate:up
SELECT throwIf(count() > 0, 'This ClickHouse database predates the rebuilt schema. Drop it and run the migrations again.')
FROM system.columns
WHERE database = currentDatabase() AND table = 'logs' AND name = 'service_name';

-- migrate:down
