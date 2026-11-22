import type { ErrorLevel, InboundFilter } from "@openperf/shared";
import {
  ATTR_EXCEPTION_MESSAGE,
  ATTR_EXCEPTION_STACKTRACE,
  ATTR_EXCEPTION_TYPE,
  ATTR_TELEMETRY_SDK_LANGUAGE,
  ATTR_USER_ID,
  OPENPERF_ATTR,
} from "@openperf/shared/attributes";
import { limitStackTrace } from "@openperf/stacktrace";

import type { Breadcrumb, ErrorEvent } from "../../models";
import { readAttributeText, readOptionalText } from "../values";
import { buildAttributeMap } from "./build-attribute-map";
import type { ResourceContext } from "./build-resource-context";
import {
  ERROR_MESSAGE_MAX_LENGTH,
  ERROR_TYPE_MAX_LENGTH,
  STACK_CAUSE_LIMIT,
  STACK_HEAD_LINES,
  STACK_LINE_LIMIT,
  STACK_TAIL_LINES,
} from "./constants";
import { createCulprit } from "./create-culprit";
import { createFingerprint } from "./create-fingerprint";
import { isNoiseError } from "./is-noise-error";

export type NormalizedError = Omit<ErrorEvent, "projectId">;

interface ExtractErrorParams {
  breadcrumbs: Breadcrumb[];
  context: ResourceContext;
  fallbackMessage: string;
  id: string;
  inboundFilters: readonly InboundFilter[];
  level: ErrorLevel;
  own: Record<string, unknown>;
  spanId: null | string;
  timestamp: string;
  traceId: null | string;
  transaction: null | string;
  values: Record<string, unknown>;
}

export const extractError = ({
  values,
  own,
  context,
  timestamp,
  level,
  transaction,
  traceId,
  spanId,
  fallbackMessage,
  breadcrumbs,
  id,
  inboundFilters,
}: ExtractErrorParams): NormalizedError | null => {
  const type = readAttributeText(values[ATTR_EXCEPTION_TYPE] ?? "Error").slice(
    0,
    ERROR_TYPE_MAX_LENGTH,
  );
  const message = readAttributeText(values[ATTR_EXCEPTION_MESSAGE] ?? fallbackMessage).slice(
    0,
    ERROR_MESSAGE_MAX_LENGTH,
  );
  const resourceAttributes = buildAttributeMap(context.values);
  const sentStack = readOptionalText(values[ATTR_EXCEPTION_STACKTRACE]);
  const limited =
    sentStack === null
      ? null
      : limitStackTrace({
          stack: sentStack,
          language: resourceAttributes[ATTR_TELEMETRY_SDK_LANGUAGE],
          maxCauses: STACK_CAUSE_LIMIT,
          maxLines: STACK_LINE_LIMIT,
          headLines: STACK_HEAD_LINES,
          tailLines: STACK_TAIL_LINES,
        });
  const stack = limited?.stack ?? null;
  const frames = limited?.trace.frames ?? [];
  const explicit = readOptionalText(values[OPENPERF_ATTR.errorFingerprint]);
  const handled = values[OPENPERF_ATTR.errorHandled];

  const error = {
    id,
    fingerprint: createFingerprint({
      type,
      message,
      stack,
      frames,
      ...(explicit ? { explicit } : {}),
    }),
    timestamp,
    environment: context.environment,
    serviceName: context.serviceName,
    platform: context.platform,
    level,
    handled: typeof handled === "boolean" ? handled : null,
    type,
    message,
    culprit: createCulprit({ frames, transaction }),
    stack,
    rawStack: null,
    transaction,
    traceId,
    spanId,
    userId: readOptionalText(values[ATTR_USER_ID]),
    attributes: buildAttributeMap(own),
    resourceAttributes,
    breadcrumbs,
  };

  return isNoiseError({ error, frames, inboundFilters }) ? null : error;
};
