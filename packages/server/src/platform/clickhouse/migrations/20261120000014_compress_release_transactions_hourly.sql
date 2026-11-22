-- migrate:up
ALTER TABLE release_transactions_hourly MODIFY SETTING default_compression_codec = 'ZSTD(1)';

-- migrate:down
