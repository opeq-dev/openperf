import type { ErrorLevel, Severity } from "@openperf/shared";
import {
  ATTR_EXCEPTION_MESSAGE,
  ATTR_EXCEPTION_STACKTRACE,
  ATTR_EXCEPTION_TYPE,
  OPENPERF_ATTR,
} from "@openperf/shared/attributes";

import type { LogEvent } from "../../models";
import type { IExportLogsServiceRequest } from "../../wire";
import { filterUrlAttributes } from "../url-filter";
import {
  getAttributes,
  readAnyValue,
  readAttributeText,
  readId,
  readOptionalText,
} from "../values";
import { buildAttributeMap } from "./build-attribute-map";
import { buildResourceContext } from "./build-resource-context";
import { extractError, type NormalizedError } from "./extract-error";
import { getTransactionName } from "./get-transaction-name";
import { readBreadcrumbs } from "./read-breadcrumbs";
import { readLogTiming } from "./read-log-timing";
import { resolveNormalizeOptions } from "./resolve-normalize-options";
import { readSeverity } from "./severity";
import type { NormalizeOptions } from "./types";

export type NormalizedLog = Omit<LogEvent, "projectId">;

const errorLevelOf = (value: Severity): ErrorLevel =>
  value === "fatal" || value === "error" ? value : "warn";

const hasException = (values: Record<string, unknown>) => {
  return Boolean(
    values[ATTR_EXCEPTION_TYPE] ??
    values[ATTR_EXCEPTION_MESSAGE] ??
    values[ATTR_EXCEPTION_STACKTRACE],
  );
};

export const normalizeLogs = (document: IExportLogsServiceRequest, options?: NormalizeOptions) => {
  const { now, createId, filteredQueryParams, inboundFilters } = resolveNormalizeOptions(options);
  const logs: NormalizedLog[] = [];
  const errors: NormalizedError[] = [];
  let rejectedLogRecords = 0;
  let noiseErrors = 0;

  for (const group of document.resourceLogs ?? []) {
    const resource = buildResourceContext(group.resource);
    const resourceAttributes = buildAttributeMap(resource.values);

    for (const scope of group.scopeLogs ?? []) {
      const scopeName = readOptionalText(scope.scope?.name);

      for (const item of scope.logRecords ?? []) {
        const timing = readLogTiming(item, now);

        if (timing === null) {
          rejectedLogRecords += 1;
          continue;
        }

        const { [OPENPERF_ATTR.breadcrumbs]: breadcrumbs, ...sent } = getAttributes(
          item.attributes,
        );
        const own = filterUrlAttributes({ attributes: sent, filteredQueryParams });
        const values = { ...resource.values, ...own };
        const { severity, severityNumber } = readSeverity(item.severityNumber, item.severityText);
        const traceId = readId(item.traceId, 16);
        const spanId = readId(item.spanId, 8);
        const body = readAttributeText(readAnyValue(item.body));

        const log = {
          id: createId(timing.timestamp),
          ...timing,
          severity,
          severityNumber,
          body,
          environment: resource.environment,
          serviceName: resource.serviceName,
          platform: resource.platform,
          traceId,
          spanId,
          scopeName,
          attributes: buildAttributeMap(own),
          resourceAttributes,
        };

        const isError = hasException(values);
        const error = isError
          ? extractError({
              values,
              own,
              context: resource,
              timestamp: timing.timestamp,
              level: errorLevelOf(severity),
              transaction:
                readOptionalText(values[OPENPERF_ATTR.transaction]) ??
                readOptionalText(
                  getTransactionName({
                    name: "",
                    named: true,
                    platform: resource.platform,
                    values,
                  }),
                ),
              traceId,
              spanId,
              fallbackMessage: body,
              breadcrumbs: readBreadcrumbs(breadcrumbs),
              id: createId(timing.timestamp),
              inboundFilters,
            })
          : null;

        if (isError && !error) {
          noiseErrors += 1;
          continue;
        }

        logs.push(log);

        if (error) {
          errors.push(error);
        }
      }
    }
  }

  return { logs, errors, rejectedLogRecords, noiseErrors };
};
