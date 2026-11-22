-- migrate:up
ALTER TABLE trace_index MODIFY SETTING default_compression_codec = 'ZSTD(1)';

-- migrate:down
