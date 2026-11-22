import { OPENPERF_ATTR } from "@openperf/shared/attributes";

import { INSTRUMENTATION_SCOPE, SDK_VERSION } from "../../../core";
import type { LogRecord } from "../../types";
import { toOtlpAttributes } from "./to-otlp-attributes";
import { toOtlpBreadcrumbs } from "./to-otlp-breadcrumbs";
import { toUnixNanos } from "./to-unix-nanos";
import type { OtlpKeyValue } from "./types";

export interface EncodeLogsParams {
  logs: LogRecord[];
  resource: OtlpKeyValue[];
}

export const encodeLogs = ({ logs, resource }: EncodeLogsParams): string => {
  return JSON.stringify({
    resourceLogs: [
      {
        resource: { attributes: resource },
        scopeLogs: [
          {
            scope: { name: INSTRUMENTATION_SCOPE, version: SDK_VERSION },
            logRecords: logs.map((log) => {
              return {
                attributes: [
                  ...toOtlpAttributes(log.attributes),
                  ...(log.breadcrumbs.length > 0
                    ? [
                        {
                          key: OPENPERF_ATTR.breadcrumbs,
                          value: toOtlpBreadcrumbs(log.breadcrumbs),
                        },
                      ]
                    : []),
                ],
                body: { stringValue: log.body },
                observedTimeUnixNano: toUnixNanos(log.timeMs),
                severityNumber: log.severityNumber,
                spanId: log.spanId,
                timeUnixNano: toUnixNanos(log.timeMs),
                traceId: log.traceId,
              };
            }),
          },
        ],
      },
    ],
  });
};
