-- migrate:up
ALTER TABLE transaction_stats_hourly MODIFY SETTING default_compression_codec = 'ZSTD(1)';

-- migrate:down
