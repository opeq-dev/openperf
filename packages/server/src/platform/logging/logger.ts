import { pino, stdSerializers, stdTimeFunctions } from "pino";

import { REDACTED_PATHS, REDACTED_VALUE } from "./constants";
import { destination } from "./destination";
import { readLogContext } from "./read-log-context";
import { redactQueryValues } from "./redact-query-values";

export const logger = pino(
  {
    level: "silent",
    base: null,
    timestamp: stdTimeFunctions.isoTime,
    formatters: { level: (label) => ({ level: label }) },
    mixin: () => ({ ...readLogContext() }),
    serializers: { err: stdSerializers.wrapErrorSerializer(redactQueryValues) },
    redact: { paths: REDACTED_PATHS, censor: REDACTED_VALUE },
  },
  destination,
);
