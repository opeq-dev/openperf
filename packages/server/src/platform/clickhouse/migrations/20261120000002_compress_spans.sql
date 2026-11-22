-- migrate:up
ALTER TABLE spans MODIFY SETTING default_compression_codec = 'ZSTD(1)';

-- migrate:down
