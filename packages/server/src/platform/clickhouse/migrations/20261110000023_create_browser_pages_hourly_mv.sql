-- migrate:up
CREATE MATERIALIZED VIEW IF NOT EXISTS browser_pages_hourly_mv TO browser_pages_hourly AS
SELECT project_id, toStartOfHour(start_time) AS hour, environment, transaction,
  countIf(op = 'pageload') AS page_views,
  uniqCombinedStateIf(12)(user_id, user_id != '') AS users_state,
  quantileTDigestStateIf(0.75)(duration_ns, op = 'pageload') AS page_load_state,
  max(start_time) AS last_seen,
  countIf(mapContains(measurements, 'lcp')) AS lcp_count,
  countIf(mapContains(measurements, 'lcp') AND measurements['lcp'] <= 2500) AS lcp_good,
  countIf(mapContains(measurements, 'lcp') AND measurements['lcp'] > 2500 AND measurements['lcp'] <= 4000) AS lcp_fair,
  countIf(mapContains(measurements, 'lcp') AND measurements['lcp'] > 4000) AS lcp_poor,
  quantileTDigestStateIf(0.75)(measurements['lcp'], mapContains(measurements, 'lcp')) AS lcp_state,
  countIf(mapContains(measurements, 'fcp')) AS fcp_count,
  countIf(mapContains(measurements, 'fcp') AND measurements['fcp'] <= 1800) AS fcp_good,
  countIf(mapContains(measurements, 'fcp') AND measurements['fcp'] > 1800 AND measurements['fcp'] <= 3000) AS fcp_fair,
  countIf(mapContains(measurements, 'fcp') AND measurements['fcp'] > 3000) AS fcp_poor,
  quantileTDigestStateIf(0.75)(measurements['fcp'], mapContains(measurements, 'fcp')) AS fcp_state,
  countIf(mapContains(measurements, 'cls')) AS cls_count,
  countIf(mapContains(measurements, 'cls') AND measurements['cls'] <= 0.1) AS cls_good,
  countIf(mapContains(measurements, 'cls') AND measurements['cls'] > 0.1 AND measurements['cls'] <= 0.25) AS cls_fair,
  countIf(mapContains(measurements, 'cls') AND measurements['cls'] > 0.25) AS cls_poor,
  quantileTDigestStateIf(0.75)(measurements['cls'], mapContains(measurements, 'cls')) AS cls_state,
  countIf(mapContains(measurements, 'inp')) AS inp_count,
  countIf(mapContains(measurements, 'inp') AND measurements['inp'] <= 200) AS inp_good,
  countIf(mapContains(measurements, 'inp') AND measurements['inp'] > 200 AND measurements['inp'] <= 500) AS inp_fair,
  countIf(mapContains(measurements, 'inp') AND measurements['inp'] > 500) AS inp_poor,
  quantileTDigestStateIf(0.75)(measurements['inp'], mapContains(measurements, 'inp')) AS inp_state,
  countIf(mapContains(measurements, 'ttfb')) AS ttfb_count,
  countIf(mapContains(measurements, 'ttfb') AND measurements['ttfb'] <= 800) AS ttfb_good,
  countIf(mapContains(measurements, 'ttfb') AND measurements['ttfb'] > 800 AND measurements['ttfb'] <= 1800) AS ttfb_fair,
  countIf(mapContains(measurements, 'ttfb') AND measurements['ttfb'] > 1800) AS ttfb_poor,
  quantileTDigestStateIf(0.75)(measurements['ttfb'], mapContains(measurements, 'ttfb')) AS ttfb_state
FROM spans
WHERE platform = 'browser' AND op IN ('pageload', 'web.vitals')
GROUP BY project_id, hour, environment, transaction;

-- migrate:down
