export const QUOTED_PATTERN = String.raw`"(?:[^"\\]|\\.|\\$)*(?:"|$)`;

export const TERM_PATTERN = new RegExp(String.raw`(?:${QUOTED_PATTERN}|[^\s"])+`, "gu");

export const KEY_PATTERN = /^[\w.-]+$/u;
