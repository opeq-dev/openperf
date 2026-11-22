import { ATTR_URL_FULL } from "@openperf/shared/attributes";

export const FILTERED = "FILTERED";

export const URL_KEYS: ReadonlySet<string> = new Set([ATTR_URL_FULL, "http.url", "http.target"]);

export const FILTERED_PARAM_STEM_PATTERN =
  /token|secret|passw|pwd|signature|credential|sess(?:ion)?id|jwt|bearer|csrf|xsrf|saml|apikey|authori[sz]ation/u;

export const FILTERED_PARAM_WORDS: ReadonlySet<string> = new Set([
  "auth",
  "key",
  "oauth",
  "session",
]);

export const FILTERED_PARAM_NAMES: ReadonlySet<string> = new Set([
  "code",
  "otp",
  "pass",
  "sid",
  "sig",
]);
