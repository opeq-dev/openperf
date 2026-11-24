export const REQUEST_ID_HEADER = "x-request-id";

export const REQUEST_ID_PATTERN = /^[\w-]{1,64}$/u;

export const REDACTED_VALUE = "[REDACTED]";

export const REDACTED_PATHS = [
  "err.params",
  "err.detail",
  "err.aggregateErrors[*].params",
  "err.aggregateErrors[*].detail",
];
