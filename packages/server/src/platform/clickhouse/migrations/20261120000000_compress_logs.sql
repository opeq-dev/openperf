-- migrate:up
ALTER TABLE logs MODIFY SETTING default_compression_codec = 'ZSTD(1)';

-- migrate:down
