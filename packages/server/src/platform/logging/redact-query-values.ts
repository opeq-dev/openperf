import { DrizzleQueryError, is } from "drizzle-orm";
import type { SerializedError } from "pino";

import { REDACTED_VALUE } from "./constants";

const collectCauses = (error: unknown, seen: Error[] = []): Error[] => {
  return error instanceof Error && !seen.includes(error)
    ? collectCauses(error.cause, [...seen, error])
    : seen;
};

export const redactQueryValues = (error: SerializedError): SerializedError => {
  const tails = collectCauses(error.raw)
    .filter((cause) => is(cause, DrizzleQueryError))
    .map((cause) => `\nparams: ${String(cause.params)}`)
    .toSorted((first, second) => second.length - first.length);
  const redact = (text: string) => {
    return tails.reduce((redacted, tail) => {
      return redacted.replaceAll(tail, `\nparams: ${REDACTED_VALUE}`);
    }, text);
  };

  return {
    ...error,
    message: redact(error.message),
    stack: redact(error.stack),
    ...(Array.isArray(error.aggregateErrors) && {
      aggregateErrors: error.aggregateErrors.map(redactQueryValues),
    }),
  };
};
