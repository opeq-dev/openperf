import { faker } from "@faker-js/faker/locale/en";
import {
  ATTR_ERROR_TYPE,
  ATTR_HTTP_REQUEST_METHOD,
  ATTR_HTTP_RESPONSE_STATUS_CODE,
  ATTR_SERVER_ADDRESS,
  ATTR_URL_FULL,
} from "@openperf/shared/attributes";

import { buildConcretePath } from "./build-concrete-path";
import { createServerTransaction } from "./create-server-transaction";
import { createSpanDraft } from "./create-span-draft";
import { generateRandomHex } from "./generate-random-hex";
import type { IncidentWindow } from "./get-incident-window";
import { isInIncident } from "./is-in-incident";
import { sampleLognormalMs } from "./sample-lognormal-ms";
import type { ServerRouteTemplate } from "./server-routes";
import type { Scenario, ScenarioUser, SpanCommon, SpanDraft, TrafficSample } from "./types";

interface CreatePageFetchParams {
  apiRoute: ServerRouteTemplate | undefined;
  common: SpanCommon;
  environment: string;
  incident: IncidentWindow;
  loadMs: number;
  pageloadSpanId: string;
  scenario: Scenario;
  startMs: number;
  traceId: string;
  user: null | ScenarioUser;
  withServer: boolean;
}

export const createPageFetch = (
  params: CreatePageFetchParams,
): { ok: boolean; server?: TrafficSample | undefined; spans: SpanDraft[] } => {
  const route = params.apiRoute;

  if (route === undefined || !faker.datatype.boolean(0.55)) {
    if (!faker.datatype.boolean(0.15)) {
      return { spans: [], ok: true };
    }

    const offsetMs = Math.round(params.loadMs * 0.35);

    const fetchMs = Math.max(
      1,
      Math.min(300 + faker.number.int(600), params.loadMs - offsetMs - 1),
    );

    const fetchStartMs = params.startMs + offsetMs;

    return {
      spans: [
        createSpanDraft({
          common: params.common,
          span: {
            spanId: generateRandomHex(16),
            parentSpanId: params.pageloadSpanId,
            name: "GET",
            kind: "client",
            startMs: fetchStartMs,
            endMs: fetchStartMs + fetchMs,
            status: "error",
            statusMessage: "TypeError: fetch failed",
            attributes: {
              [ATTR_HTTP_REQUEST_METHOD]: "GET",
              [ATTR_URL_FULL]: `${params.scenario.apiOrigin}/api/recommendations`,
              [ATTR_SERVER_ADDRESS]: new URL(params.scenario.apiOrigin).host,
              [ATTR_ERROR_TYPE]: "TypeError",
            },
          },
        }),
      ],
      ok: false,
    };
  }

  const spanId = generateRandomHex(16);
  const offsetMs = Math.round(params.loadMs * 0.3);
  const fetchStartMs = params.startMs + offsetMs;

  const server = params.withServer
    ? createServerTransaction({
        scenario: params.scenario,
        route,
        environment: params.environment,
        user: params.user,
        start: new Date(fetchStartMs + 8),
        parent: { spanId },
        traceId: params.traceId,
        incident: isInIncident({ moment: new Date(fetchStartMs), incident: params.incident }),
      })
    : undefined;

  const ok = server ? server.sample.ok : !faker.datatype.boolean(route.failureRate);

  const fetchMs = server
    ? server.sample.durationMs + 15 + faker.number.int(45)
    : Math.max(
        1,
        Math.min(
          sampleLognormalMs({ medianMs: route.medianMs + 30, sigma: 0.45 }),
          params.loadMs - offsetMs - 1,
        ),
      );

  const status = server?.sample.status ?? (ok ? 200 : faker.helpers.arrayElement([500, 502, 503]));

  return {
    spans: [
      createSpanDraft({
        common: params.common,
        span: {
          spanId,
          parentSpanId: params.pageloadSpanId,
          name: route.method,
          kind: "client",
          startMs: fetchStartMs,
          endMs: fetchStartMs + fetchMs,
          status: ok ? "unset" : "error",
          attributes: {
            [ATTR_HTTP_REQUEST_METHOD]: route.method,
            [ATTR_URL_FULL]: `${params.scenario.apiOrigin}${server?.sample.urlPath ?? buildConcretePath(route.route)}`,
            [ATTR_SERVER_ADDRESS]: new URL(params.scenario.apiOrigin).host,
            [ATTR_HTTP_RESPONSE_STATUS_CODE]: status,
            ...(ok ? {} : { [ATTR_ERROR_TYPE]: String(status) }),
          },
        },
      }),
      ...(server?.spans ?? []),
    ],
    ok,
    server: server?.sample,
  };
};
