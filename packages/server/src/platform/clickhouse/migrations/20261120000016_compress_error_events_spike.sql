-- migrate:up
ALTER TABLE error_events_spike MODIFY SETTING default_compression_codec = 'ZSTD(1)';

-- migrate:down
