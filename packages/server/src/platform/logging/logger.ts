import { pino, stdTimeFunctions } from "pino";

import { REDACTED_PATHS } from "./constants";
import { destination } from "./destination";
import { readLogContext } from "./read-log-context";

export const logger = pino(
  {
    level: "silent",
    base: null,
    timestamp: stdTimeFunctions.isoTime,
    formatters: { level: (label) => ({ level: label }) },
    mixin: () => ({ ...readLogContext() }),
    redact: { paths: REDACTED_PATHS, censor: "[REDACTED]" },
  },
  destination,
);
