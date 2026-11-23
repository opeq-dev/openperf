-- migrate:up
CREATE MATERIALIZED VIEW IF NOT EXISTS replays_daily_mv TO replays_daily AS
SELECT project_id, toDate(started_at) AS day, session_id,
  min(started_at) AS first_start,
  max(ended_at) AS last_end,
  count() AS segments,
  sum(replay_segments.size_bytes) AS size_bytes,
  sum(replay_segments.clicks) AS clicks,
  sum(replay_segments.errors) AS errors,
  sum(replay_segments.active_ms) AS active_ms,
  argMinState(
    tuple(url, environment, version, browser_name, browser_version, os_name, viewport_width, viewport_height),
    segment
  ) AS entry,
  argMaxState(
    tuple(user_id, user_name, user_email, user_avatar, user_url),
    toUInt32(if(user_id != '' OR user_name != '' OR user_email != '', segment + 1, 0))
  ) AS user
FROM replay_segments
GROUP BY project_id, day, session_id;

-- migrate:down
