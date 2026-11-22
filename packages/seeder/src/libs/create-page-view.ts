import { faker } from "@faker-js/faker/locale/en";
import { ATTR_URL_PATH, OPENPERF_ATTR } from "@openperf/shared/attributes";
import { clamp } from "radashi";

import type { BrowserRouteTemplate } from "./browser-routes";
import { buildConcretePath } from "./build-concrete-path";
import { createPageFetch } from "./create-page-fetch";
import { createResource } from "./create-resource";
import { createSample } from "./create-sample";
import { createSpanDraft } from "./create-span-draft";
import { createThirdPartyRequests } from "./create-third-party-requests";
import { createVitalMeasurements } from "./create-vital-measurements";
import { generateRandomHex } from "./generate-random-hex";
import type { IncidentWindow } from "./get-incident-window";
import { sampleLognormalMs } from "./sample-lognormal-ms";
import type {
  Scenario,
  ScenarioUser,
  SpanCommon,
  SpanDraft,
  TrafficSample,
  VitalWeights,
} from "./types";

interface VitalsSpanParams {
  bias: number;
  common: SpanCommon;
  loadMs: number;
  pageloadSpanId: string;
  startMs: number;
  transaction: string;
  urlPath: string;
  vitals: VitalWeights;
}

const vitalsSpan = (params: VitalsSpanParams): SpanDraft => {
  const measurements = createVitalMeasurements({
    good: Math.max(5, params.vitals.good - params.bias),
    fair: params.vitals.fair,
    poor: Math.max(1, params.vitals.poor + params.bias),
  });

  const vitalsMs = 40 + faker.number.int(60);
  const ttfbMs = Math.max(20, Math.round(measurements.ttfb ?? 60));
  const vitalsStartMs = params.startMs + clamp(params.loadMs - vitalsMs - 1, 1, ttfbMs);

  return createSpanDraft({
    common: params.common,
    span: {
      spanId: generateRandomHex(16),
      parentSpanId: params.pageloadSpanId,
      name: "web vitals",
      kind: "internal",
      startMs: vitalsStartMs,
      endMs: vitalsStartMs + vitalsMs,
      attributes: {
        [OPENPERF_ATTR.op]: "web.vitals",
        [OPENPERF_ATTR.transaction]: params.transaction,
        [ATTR_URL_PATH]: params.urlPath,
        ...Object.fromEntries(
          Object.entries(measurements).map(([name, value]) => [
            `${OPENPERF_ATTR.measurementPrefix}${name}`,
            value,
          ]),
        ),
      },
    },
  });
};

interface CreatePageViewParams {
  environment: string;
  incident: IncidentWindow;
  route: BrowserRouteTemplate;
  scenario: Scenario;
  start: Date;
  user: null | ScenarioUser;
  withServer: boolean;
}

export const createPageView = (
  params: CreatePageViewParams,
): { sample: TrafficSample; server?: TrafficSample | undefined; spans: SpanDraft[] } => {
  const traceId = generateRandomHex(32);
  const pageloadSpanId = generateRandomHex(16);
  const startMs = params.start.getTime();
  const bias = params.route.vitalsBias ?? 0;

  const loadMs = sampleLognormalMs({
    medianMs: 1600 * params.scenario.profile.latencyScale * (1 + bias / 40),
    sigma: 0.5,
  });

  const urlPath = buildConcretePath(params.route.path);

  const common: SpanCommon = {
    traceId,
    user: params.user,
    resource: createResource({
      scenario: params.scenario,
      service: "web",
      environment: params.environment,
      moment: params.start,
      platform: "browser",
    }),
  };

  const fetch = createPageFetch({
    scenario: params.scenario,
    apiRoute: params.scenario.serverRoutes.find(
      (candidate) => candidate.route === params.route.apiRoute,
    ),
    environment: params.environment,
    user: params.user,
    traceId,
    pageloadSpanId,
    startMs,
    loadMs,
    incident: params.incident,
    withServer: params.withServer,
    common,
  });

  const pageloadMs = Math.max(loadMs, ...fetch.spans.map((span) => span.endMs - startMs));

  return {
    spans: [
      createSpanDraft({
        common,
        span: {
          spanId: pageloadSpanId,
          parentSpanId: null,
          name: params.route.path,
          kind: "internal",
          startMs,
          endMs: startMs + pageloadMs,
          attributes: {
            [OPENPERF_ATTR.op]: "pageload",
            [OPENPERF_ATTR.transaction]: params.route.transaction,
            [ATTR_URL_PATH]: urlPath,
          },
        },
      }),
      vitalsSpan({
        vitals: params.scenario.profile.vitals,
        bias,
        common,
        pageloadSpanId,
        startMs,
        loadMs,
        transaction: params.route.transaction,
        urlPath,
      }),
      ...fetch.spans,
      ...createThirdPartyRequests({
        scenario: params.scenario,
        common,
        pageloadSpanId,
        startMs,
        loadMs,
      }),
    ],
    sample: createSample({
      traceId,
      rootSpanId: pageloadSpanId,
      transaction: params.route.transaction,
      serviceName: "web",
      environment: params.environment,
      platform: "browser",
      user: params.user,
      timestampMs: startMs,
      ok: fetch.ok,
      durationMs: pageloadMs,
      status: 200,
      urlPath,
      httpRoute: params.route.path,
    }),
    server: fetch.server,
  };
};
