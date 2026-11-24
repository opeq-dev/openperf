import {
  decodeOtlpBody,
  DEFAULT_OTLP_LIMITS,
  normalizeLogs,
  normalizeTraces,
} from "@openperf/server/otlp";

import { readRequestBody } from "./read-request-body";
import type { FakeRequest, TestExport } from "./types";

export const readExport = async (requests: FakeRequest[]): Promise<TestExport> => {
  const decode = async <Signal extends "logs" | "traces">(signal: Signal) => {
    return await Promise.all(
      requests
        .filter((request) => request.url === `https://ingest.test/ingest/v1/${signal}`)
        .map(async (request) => {
          return decodeOtlpBody({
            body: await readRequestBody(request),
            contentType: "application/json",
            limits: DEFAULT_OTLP_LIMITS,
            signal,
          });
        }),
    );
  };
  const traces = (await decode("traces")).map((document) => normalizeTraces(document));
  const logs = (await decode("logs")).map((document) => normalizeLogs(document));

  return {
    logErrors: logs.flatMap((batch) => batch.errors),
    spanErrors: traces.flatMap((batch) => batch.errors),
    spans: traces.flatMap((batch) => batch.spans),
  };
};
