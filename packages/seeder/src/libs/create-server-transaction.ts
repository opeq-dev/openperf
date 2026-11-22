import { faker } from "@faker-js/faker/locale/en";
import {
  ATTR_HTTP_REQUEST_METHOD,
  ATTR_HTTP_RESPONSE_STATUS_CODE,
  ATTR_HTTP_ROUTE,
  ATTR_URL_PATH,
} from "@openperf/shared/attributes";

import { buildConcretePath } from "./build-concrete-path";
import { createResource } from "./create-resource";
import { createSample } from "./create-sample";
import { createSpanDraft } from "./create-span-draft";
import { generateRandomHex } from "./generate-random-hex";
import { pickHttpStatus } from "./pick-http-status";
import { sampleLognormalMs } from "./sample-lognormal-ms";
import { createChildSpans } from "./server-children";
import type { ServerRouteTemplate } from "./server-routes";
import type { Scenario, ScenarioUser, SpanCommon, SpanDraft, TrafficSample } from "./types";

interface CreateServerTransactionParams {
  environment: string;
  incident: boolean;
  parent?: { spanId: string } | undefined;
  route: ServerRouteTemplate;
  scenario: Scenario;
  start: Date;
  traceId?: string | undefined;
  user: null | ScenarioUser;
}

const resolveOutcome = (params: CreateServerTransactionParams) => {
  const slow = faker.datatype.boolean(0.03);

  const incidentScale =
    params.incident && params.route.incidentSensitive
      ? faker.number.float({ min: 3.5, max: 5.5 })
      : 1;

  const durationMs = sampleLognormalMs({
    medianMs:
      params.route.medianMs *
      params.scenario.profile.latencyScale *
      incidentScale *
      (slow ? faker.number.float({ min: 3, max: 6 }) : 1),
    sigma: 0.45,
  });

  const baseFailureRate = params.route.failureRate * params.scenario.profile.failureScale;

  const failureRate =
    params.incident && params.route.incidentSensitive
      ? Math.min(0.6, baseFailureRate * 8)
      : Math.min(0.5, baseFailureRate);

  const failed = faker.datatype.boolean(failureRate);

  const status = pickHttpStatus({
    method: params.route.method,
    failed,
    clientError: !failed && faker.datatype.boolean(params.scenario.profile.clientErrorRate),
  });

  return { durationMs, failed, status };
};

export const createServerTransaction = (
  params: CreateServerTransactionParams,
): { sample: TrafficSample; spans: SpanDraft[] } => {
  const traceId = params.traceId ?? generateRandomHex(32);
  const rootSpanId = generateRandomHex(16);
  const outcome = resolveOutcome(params);
  const startMs = params.start.getTime();
  const urlPath = buildConcretePath(params.route.route);

  const common: SpanCommon = {
    traceId,
    user: params.user,
    resource: createResource({
      scenario: params.scenario,
      service: params.route.service,
      environment: params.environment,
      moment: params.start,
      platform: "server",
    }),
  };

  const root = createSpanDraft({
    common,
    span: {
      spanId: rootSpanId,
      parentSpanId: params.parent?.spanId ?? null,
      name: `${params.route.method} ${params.route.route}`,
      kind: "server",
      startMs,
      endMs: startMs + outcome.durationMs,
      status: outcome.failed ? "error" : "unset",
      statusMessage: outcome.failed
        ? faker.helpers.arrayElement(["internal error", "upstream failure", "request aborted"])
        : null,
      attributes: {
        [ATTR_HTTP_REQUEST_METHOD]: params.route.method,
        [ATTR_HTTP_ROUTE]: params.route.route,
        [ATTR_URL_PATH]: urlPath,
        [ATTR_HTTP_RESPONSE_STATUS_CODE]: outcome.status,
      },
    },
  });

  const children = createChildSpans({
    route: params.route,
    common,
    resourceFor: (service) =>
      createResource({
        scenario: params.scenario,
        service,
        environment: params.environment,
        moment: params.start,
        platform: "server",
      }),
    rootSpanId,
    startMs,
    durationMs: outcome.durationMs,
    incident: params.incident,
  });

  return {
    spans: [root, ...children],
    sample: createSample({
      traceId,
      rootSpanId,
      transaction: `${params.route.method} ${params.route.route}`,
      serviceName: params.route.service,
      environment: params.environment,
      platform: "server",
      user: params.user,
      timestampMs: startMs,
      ok: !outcome.failed,
      durationMs: outcome.durationMs,
      status: outcome.status,
      urlPath,
      httpRoute: params.route.route,
    }),
  };
};
