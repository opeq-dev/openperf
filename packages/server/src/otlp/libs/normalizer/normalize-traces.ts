import { OPENPERF_ATTR } from "@openperf/shared/attributes";
import { SpanStatusCode } from "@opentelemetry/api";

import type { Span } from "../../models";
import type { IExportTraceServiceRequest } from "../../wire";
import { describeSpan, sanitizeSpanAttributes } from "../spans";
import { getAttributes, readId, readOptionalText, readText } from "../values";
import { assignSegmentIds } from "./assign-segment-ids";
import { buildAttributeMap } from "./build-attribute-map";
import { buildResourceContext } from "./build-resource-context";
import { REPORT_OPS, spanKindsByCode, spanStatusesByCode } from "./constants";
import { dedupeSpanErrors } from "./dedupe-span-errors";
import { extractError, type NormalizedError } from "./extract-error";
import { getOp } from "./get-op";
import { getTransactionName } from "./get-transaction-name";
import { isTransactionSpan } from "./is-transaction-span";
import { readSpanEvents } from "./read-span-events";
import { readSpanFields } from "./read-span-fields";
import { readSpanTiming } from "./read-span-timing";
import { resolveNormalizeOptions } from "./resolve-normalize-options";
import type { NormalizeOptions } from "./types";

export type NormalizedSpan = Omit<Span, "projectId">;

const measurementsOf = (values: Record<string, unknown>) => {
  const prefix = OPENPERF_ATTR.measurementPrefix;
  const measurements: Record<string, number> = {};

  for (const [key, value] of Object.entries(values)) {
    if (!key.startsWith(prefix)) {
      continue;
    }

    const parsed = Number(value);

    if (Number.isFinite(parsed)) {
      measurements[key.slice(prefix.length)] = parsed;
    }
  }

  return measurements;
};

export const normalizeTraces = (
  document: IExportTraceServiceRequest,
  options?: NormalizeOptions,
) => {
  const { now, createId, filteredQueryParams, inboundFilters } = resolveNormalizeOptions(options);
  const spans: NormalizedSpan[] = [];
  const errors: NormalizedError[] = [];
  let rejectedSpans = 0;
  let noiseErrors = 0;

  for (const group of document.resourceSpans ?? []) {
    const resource = buildResourceContext(group.resource);
    const resourceAttributes = buildAttributeMap(resource.values);

    for (const scope of group.scopeSpans ?? []) {
      for (const span of scope.spans ?? []) {
        const traceId = readId(span.traceId, 16);
        const spanId = readId(span.spanId, 8);
        const timing = readSpanTiming(span, now);

        if (traceId === null || spanId === null || timing === null) {
          rejectedSpans += 1;
          continue;
        }

        const own = sanitizeSpanAttributes({
          attributes: getAttributes(span.attributes),
          filteredQueryParams,
          resource: resource.values,
        });

        const values = { ...resource.values, ...own };

        const kind = spanKindsByCode[span.kind] ?? "internal";
        const status = spanStatusesByCode[span.status?.code ?? SpanStatusCode.UNSET] ?? "unset";
        const statusMessage = readOptionalText(span.status?.message);
        const parentSpanId = readId(span.parentSpanId, 8);
        const isRoot = parentSpanId === null;
        const name = readText(span.name);
        const op = getOp({ name, kind, values, platform: resource.platform });
        const isTransaction = isTransactionSpan({ op, kind, isRoot, platform: resource.platform });

        const transaction = getTransactionName({
          named: isTransaction || REPORT_OPS.has(op),
          values,
          name,
          platform: resource.platform,
        });

        const dependency = describeSpan({ op, name, values });

        const { events, exceptions } = readSpanEvents({
          events: span.events,
          now,
          startTime: timing.startTime,
        });

        spans.push({
          traceId,
          spanId,
          parentSpanId,
          segmentId: "",
          segmentTransaction: "",
          segmentOp: "",
          isRoot,
          isTransaction,
          transaction,
          name,
          op,
          ...dependency,
          kind,
          status,
          statusMessage,
          ...timing,
          environment: resource.environment,
          serviceName: resource.serviceName,
          platform: resource.platform,
          ...readSpanFields(values),
          measurements: measurementsOf(values),
          attributes: buildAttributeMap(own),
          resourceAttributes,
          events,
        });

        for (const exception of exceptions) {
          const error = extractError({
            values: { ...values, ...exception.values },
            own: { ...own, ...exception.values },
            context: resource,
            timestamp: exception.timestamp,
            level: "error",
            transaction: transaction || null,
            traceId,
            spanId,
            fallbackMessage: statusMessage ?? name,
            breadcrumbs: [],
            id: createId(exception.timestamp),
            inboundFilters,
          });

          if (error) {
            errors.push(error);
          } else {
            noiseErrors += 1;
          }
        }
      }
    }
  }

  assignSegmentIds(spans);

  return { spans, errors: dedupeSpanErrors({ errors, spans }), rejectedSpans, noiseErrors };
};
