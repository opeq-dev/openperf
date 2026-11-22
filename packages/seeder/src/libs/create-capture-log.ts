import { faker } from "@faker-js/faker/locale/en";
import {
  ATTR_HTTP_ROUTE,
  ATTR_URL_PATH,
  ATTR_USER_EMAIL,
  ATTR_USER_ID,
  OPENPERF_ATTR,
} from "@openperf/shared/attributes";

import { createBreadcrumbs } from "./create-breadcrumbs";
import { createExceptionAttributes } from "./create-exception-attributes";
import { createResource } from "./create-resource";
import { SDK_SCOPE } from "./otlp";
import type { ErrorOccurrence, LogDraft, Scenario } from "./types";

interface CreateCaptureLogParams {
  occurrence: ErrorOccurrence;
  scenario: Scenario;
}

export const createCaptureLog = ({ occurrence, scenario }: CreateCaptureLogParams): LogDraft => {
  const { definition, sample, user } = occurrence;

  return {
    timestampMs: occurrence.atMs,
    observedMs: occurrence.atMs + 30 + faker.number.int(60),
    severity: definition.level,
    body: occurrence.message,
    scope: SDK_SCOPE,
    traceId: sample?.traceId ?? null,
    spanId: sample?.rootSpanId ?? null,
    resource: createResource({
      scenario,
      service: occurrence.serviceName,
      environment: occurrence.environment,
      moment: new Date(sample ? Date.parse(sample.timestamp) : occurrence.atMs),
      platform: definition.platform,
    }),
    attributes: {
      ...createExceptionAttributes({ occurrence, scenario }),
      "request.id": occurrence.requestId,
      ...(user ? { [ATTR_USER_ID]: user.id, [ATTR_USER_EMAIL]: user.email } : {}),
      ...(definition.platform === "browser"
        ? {
            [ATTR_URL_PATH]: sample?.urlPath ?? "/",
            [OPENPERF_ATTR.breadcrumbs]: createBreadcrumbs({
              errorAtMs: occurrence.atMs,
              message: definition.message,
              urlPath: sample?.urlPath ?? "/",
            }),
          }
        : {}),
      ...(definition.platform === "server" && sample
        ? { [ATTR_HTTP_ROUTE]: sample.httpRoute, [OPENPERF_ATTR.transaction]: sample.transaction }
        : {}),
    },
  };
};
