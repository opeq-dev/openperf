-- migrate:up
ALTER TABLE logs_hourly MODIFY SETTING default_compression_codec = 'ZSTD(1)';

-- migrate:down
