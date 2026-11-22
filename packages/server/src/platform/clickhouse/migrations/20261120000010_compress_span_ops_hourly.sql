-- migrate:up
ALTER TABLE span_ops_hourly MODIFY SETTING default_compression_codec = 'ZSTD(1)';

-- migrate:down
