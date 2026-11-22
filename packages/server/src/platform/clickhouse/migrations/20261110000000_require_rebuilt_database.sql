-- migrate:up
SELECT throwIf(count() > 0, 'This ClickHouse database predates the rebuilt schema. Drop it and run the migrations again.')
FROM system.tables
WHERE database = currentDatabase() AND name = 'transactions_daily';

-- migrate:down
