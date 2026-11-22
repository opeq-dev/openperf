-- migrate:up
ALTER TABLE release_errors_hourly MODIFY SETTING default_compression_codec = 'ZSTD(1)';

-- migrate:down
