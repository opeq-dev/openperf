import type { ErrorLevel, InboundFilter } from "@openperf/shared";
import {
  ATTR_EXCEPTION_MESSAGE,
  ATTR_EXCEPTION_STACKTRACE,
  ATTR_EXCEPTION_TYPE,
  ATTR_TELEMETRY_SDK_LANGUAGE,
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
import { readUserId } from "./read-user-id";

export type NormalizedError = Omit<ErrorEvent, "projectId">;

interface ExtractErrorParams {
  attributes: Record<string, unknown>;
  breadcrumbs: Breadcrumb[];
  exception: Record<string, unknown>;
  fallbackMessage: string;
  id: string;
  inboundFilters: readonly InboundFilter[];
  level: ErrorLevel;
  resource: ResourceContext;
  spanId: null | string;
  timestamp: string;
  traceId: null | string;
  transaction: null | string;
}

export const extractError = ({
  attributes,
  exception,
  resource,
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
  const type = readAttributeText(exception[ATTR_EXCEPTION_TYPE] ?? "Error").slice(
    0,
    ERROR_TYPE_MAX_LENGTH,
  );
  const message = readAttributeText(exception[ATTR_EXCEPTION_MESSAGE] ?? fallbackMessage).slice(
    0,
    ERROR_MESSAGE_MAX_LENGTH,
  );
  const sentStack = readOptionalText(exception[ATTR_EXCEPTION_STACKTRACE]);
  const limited =
    sentStack === null
      ? null
      : limitStackTrace({
          stack: sentStack,
          language: resource.attributes[ATTR_TELEMETRY_SDK_LANGUAGE],
          maxCauses: STACK_CAUSE_LIMIT,
          maxLines: STACK_LINE_LIMIT,
          headLines: STACK_HEAD_LINES,
          tailLines: STACK_TAIL_LINES,
        });
  const stack = limited?.stack ?? null;
  const frames = limited?.trace.frames ?? [];
  const explicit = readOptionalText(attributes[OPENPERF_ATTR.errorFingerprint]);
  const handled = attributes[OPENPERF_ATTR.errorHandled];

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
    environment: resource.environment,
    platform: resource.platform,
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
    userId: readUserId({ attributes, resource }),
    attributes: buildAttributeMap(attributes),
    resourceAttributes: resource.attributes,
    breadcrumbs,
  };

  return isNoiseError({ error, frames, inboundFilters }) ? null : error;
};
