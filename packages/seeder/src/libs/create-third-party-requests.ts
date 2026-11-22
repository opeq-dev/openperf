import { faker } from "@faker-js/faker/locale/en";
import {
  ATTR_ERROR_TYPE,
  ATTR_HTTP_REQUEST_METHOD,
  ATTR_HTTP_RESPONSE_STATUS_CODE,
  ATTR_SERVER_ADDRESS,
  ATTR_URL_FULL,
} from "@openperf/shared/attributes";

import { createSpanDraft } from "./create-span-draft";
import { generateRandomHex } from "./generate-random-hex";
import { sampleLognormalMs } from "./sample-lognormal-ms";
import type { RequestTarget, Scenario, SpanCommon, SpanDraft } from "./types";

interface CreateThirdPartyRequestsParams {
  common: SpanCommon;
  loadMs: number;
  pageloadSpanId: string;
  scenario: Scenario;
  startMs: number;
}

const pickRequestStatus = (target: RequestTarget, failed: boolean): null | number => {
  if (failed) {
    return faker.helpers.weightedArrayElement([
      { weight: 3, value: null },
      { weight: 2, value: 429 },
      { weight: 3, value: 500 },
      { weight: 1, value: 502 },
      { weight: 2, value: 503 },
    ]);
  }

  if (target.method === "POST") {
    return faker.datatype.boolean(0.4) ? 204 : 200;
  }

  return faker.datatype.boolean(0.15) ? 304 : 200;
};

export const createThirdPartyRequests = (params: CreateThirdPartyRequestsParams): SpanDraft[] => {
  if (params.loadMs < 20 || params.scenario.requestTargets.length === 0) {
    return [];
  }

  const weights = params.scenario.requestTargets.map((target) => ({
    weight: target.weight,
    value: target,
  }));

  return Array.from({ length: faker.number.int({ min: 1, max: 6 }) }, () => {
    const target = faker.helpers.weightedArrayElement(weights);
    const offsetMs = faker.number.int({ min: 0, max: Math.floor(params.loadMs * 0.8) });

    const durationMs = Math.max(
      1,
      Math.min(
        sampleLognormalMs({
          medianMs: target.medianMs * params.scenario.profile.latencyScale,
          sigma: 0.5,
        }),
        params.loadMs - offsetMs - 1,
      ),
    );

    const failed = faker.datatype.boolean(
      target.failureRate * params.scenario.profile.failureScale,
    );

    const status = pickRequestStatus(target, failed);
    const startMs = params.startMs + offsetMs;

    return createSpanDraft({
      common: params.common,
      span: {
        spanId: generateRandomHex(16),
        parentSpanId: params.pageloadSpanId,
        name: target.method,
        kind: "client",
        startMs,
        endMs: startMs + durationMs,
        status: failed ? "error" : "unset",
        statusMessage: status === null ? "TypeError: Failed to fetch" : null,
        attributes: {
          [ATTR_HTTP_REQUEST_METHOD]: target.method,
          [ATTR_URL_FULL]: `https://${target.host}${target.path}`,
          [ATTR_SERVER_ADDRESS]: target.host,
          ...(status === null ? {} : { [ATTR_HTTP_RESPONSE_STATUS_CODE]: status }),
          ...(failed ? { [ATTR_ERROR_TYPE]: status === null ? "TypeError" : String(status) } : {}),
        },
      },
    });
  });
};
