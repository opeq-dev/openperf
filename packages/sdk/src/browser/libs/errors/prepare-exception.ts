import {
  ATTR_EXCEPTION_MESSAGE,
  ATTR_EXCEPTION_STACKTRACE,
  ATTR_EXCEPTION_TYPE,
} from "@openperf/shared/attributes";
import { parseJavaScriptStackTrace } from "@openperf/stacktrace/javascript";

import { type Attributes, compactAttributes } from "../../../core";
import type { ErrorCaptureOptions, TextPattern } from "../../types";

export interface PrepareExceptionParams {
  error: unknown;
  errorCapture: ErrorCaptureOptions;
  exception: Attributes;
}

const matchesAny = (value: string, patterns: readonly TextPattern[] = []) => {
  return patterns.some((pattern) => {
    return typeof pattern === "string" ? value.includes(pattern) : value.search(pattern) !== -1;
  });
};

const readText = (value: unknown) => (typeof value === "string" ? value : undefined);

export const prepareException = ({
  error,
  exception,
  errorCapture,
}: PrepareExceptionParams): Attributes | null => {
  const message = readText(exception[ATTR_EXCEPTION_MESSAGE]);
  const stack = readText(exception[ATTR_EXCEPTION_STACKTRACE]);
  const type = readText(exception[ATTR_EXCEPTION_TYPE]);

  if (
    matchesAny(message ?? "", errorCapture.ignoreErrors) ||
    matchesAny(`${type ?? "Error"}: ${message ?? ""}`, errorCapture.ignoreErrors) ||
    matchesAny(parseJavaScriptStackTrace(stack ?? "").frames[0]?.file ?? "", errorCapture.denyUrls)
  ) {
    return null;
  }

  if (!errorCapture.beforeSend) {
    return exception;
  }

  try {
    const changed = errorCapture.beforeSend({ error, message, stack, type });

    return (
      changed &&
      compactAttributes({
        ...exception,
        [ATTR_EXCEPTION_MESSAGE]: changed.message,
        [ATTR_EXCEPTION_STACKTRACE]: changed.stack,
        [ATTR_EXCEPTION_TYPE]: changed.type,
      })
    );
  } catch {
    return exception;
  }
};
