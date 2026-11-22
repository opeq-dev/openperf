-- migrate:up
ALTER TABLE error_events MODIFY SETTING default_compression_codec = 'ZSTD(1)';

-- migrate:down
