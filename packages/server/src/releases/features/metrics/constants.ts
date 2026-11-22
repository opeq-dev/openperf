export const ADOPTION_HOURS = 48;

export const ERROR_COLUMNS = `sum(cnt) AS errors, uniqExact(fingerprint) AS issues,
  uniqCombinedMerge(12)(users_state) AS users, min(first_seen) AS first_seen, max(last_seen) AS last_seen`;

export const TRANSACTION_COLUMNS = `countMerge(cnt_state) AS transactions,
  countIfMerge(err_state) AS failed, uniqCombinedMerge(12)(users_state) AS users,
  quantilesTDigestMerge(0.5, 0.95)(dur_state) AS durations,
  min(first_seen) AS first_seen, max(last_seen) AS last_seen`;
