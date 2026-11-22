-- migrate:up
ALTER TABLE traces_daily MODIFY SETTING default_compression_codec = 'ZSTD(1)';

-- migrate:down
