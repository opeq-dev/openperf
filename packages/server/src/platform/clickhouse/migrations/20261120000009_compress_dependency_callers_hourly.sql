-- migrate:up
ALTER TABLE dependency_callers_hourly MODIFY SETTING default_compression_codec = 'ZSTD(1)';

-- migrate:down
