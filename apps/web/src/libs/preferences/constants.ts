export const PREFERENCES_COOKIE = "preferences";

export const TIME_ZONE_COOKIE = "tz";

export const WEEK_STARTS_ON = { monday: 1, sunday: 0, saturday: 6 } as const;

export const THEMES = ["system", "light", "dark"] as const;

export type Theme = (typeof THEMES)[number];
