import {
  ATTR_EXCEPTION_MESSAGE,
  ATTR_EXCEPTION_STACKTRACE,
  ATTR_EXCEPTION_TYPE,
  OPENPERF_ATTR,
} from "@openperf/shared/attributes";
import {
  JAVASCRIPT_CAUSE_PREFIX,
  parseJavaScriptStackTrace,
} from "@openperf/stacktrace/javascript";

import type { Attributes, CaptureContext } from "../../types";
import { compactAttributes } from "../attributes";
import { MAX_CAUSES, MAX_DESCRIBED_KEYS } from "./constants";
import { getErrorId } from "./get-error-id";
import type { ErrorLike } from "./types";

export interface BuildExceptionAttributesParams extends CaptureContext {
  error: unknown;
}

const getExceptionType = ({ code, name }: ErrorLike): unknown => {
  if (typeof code === "string") {
    return code;
  }

  return name ?? (typeof code === "number" ? String(code) : undefined);
};

const describeObject = (error: object) => {
  const kind = Object.prototype.toString.call(error).slice(8, -1);

  if (typeof Event !== "undefined" && error instanceof Event) {
    return typeof Element !== "undefined" && error.target instanceof Element
      ? `${kind} thrown: ${error.type} on ${error.target.tagName.toLowerCase()}`
      : `${kind} thrown: ${error.type}`;
  }

  const keys = Object.keys(error).slice(0, MAX_DESCRIBED_KEYS);
  return keys.length > 0 ? `${kind} thrown with keys: ${keys.join(", ")}` : `${kind} thrown`;
};

const toErrorLike = (error: unknown): ErrorLike => {
  if (typeof error !== "object" || error === null) {
    return { message: String(error) };
  }

  const errorLike: ErrorLike = error;

  if (typeof errorLike.message === "string") {
    return errorLike;
  }

  const { cause, code, errors, name, stack } = errorLike;

  return (
    Object.values(error).find((value): value is Error => value instanceof Error) ?? {
      cause,
      code,
      errors,
      message: describeObject(error),
      name,
      stack,
    }
  );
};

const readCauses = ({ cause, errors }: ErrorLike, depth = 1): unknown[] => {
  if (depth > MAX_CAUSES) {
    return [];
  }

  const next: unknown[] = Array.isArray(errors) ? errors : [];

  return (cause === undefined || cause === null ? next : [cause])
    .slice(0, MAX_CAUSES)
    .flatMap((item) => [item].concat(readCauses(toErrorLike(item), depth + 1)))
    .slice(0, MAX_CAUSES);
};

const readText = (value: unknown) => (typeof value === "string" ? value : "");

const formatError = ({ message, name, stack }: ErrorLike) => {
  const text = readText(stack);
  const titleEnd = text.indexOf("\n");
  const firstLine = titleEnd === -1 ? text : text.slice(0, titleEnd);

  return text !== "" && parseJavaScriptStackTrace(firstLine).frames.length === 0
    ? text
    : [[readText(name) || "Error", readText(message)].filter(Boolean).join(": "), text]
        .filter(Boolean)
        .join("\n");
};

export const buildExceptionAttributes = ({
  error,
  fingerprint,
  handled,
}: BuildExceptionAttributesParams): Attributes => {
  const errorLike = toErrorLike(error);
  const causes = readCauses(errorLike);

  return compactAttributes({
    [ATTR_EXCEPTION_TYPE]: getExceptionType(errorLike),
    [ATTR_EXCEPTION_MESSAGE]: errorLike.message,
    [ATTR_EXCEPTION_STACKTRACE]:
      causes.length > 0
        ? [formatError(errorLike), ...causes.map((cause) => formatError(toErrorLike(cause)))].join(
            `\n${JAVASCRIPT_CAUSE_PREFIX}`,
          )
        : errorLike.stack,
    [OPENPERF_ATTR.errorId]: getErrorId(errorLike instanceof Error ? errorLike : error),
    [OPENPERF_ATTR.errorHandled]: handled,
    [OPENPERF_ATTR.errorFingerprint]: fingerprint,
  });
};
