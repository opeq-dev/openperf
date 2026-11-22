-- migrate:up
ALTER TABLE browser_pages_hourly MODIFY SETTING default_compression_codec = 'ZSTD(1)';

-- migrate:down
