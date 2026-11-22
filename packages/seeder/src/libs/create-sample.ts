import type { DemoService } from "@openperf/server/ingest";
import type { Platform } from "@openperf/shared";

import { generateOpaqueId } from "./generate-opaque-id";
import type { ScenarioUser, TrafficSample } from "./types";

interface CreateSampleParams {
  durationMs: number;
  environment: string;
  httpRoute: string;
  ok: boolean;
  platform: Platform;
  rootSpanId: string;
  service: DemoService;
  status: number;
  timestampMs: number;
  traceId: string;
  transaction: string;
  urlPath: string;
  user: null | ScenarioUser;
}

export const createSample = (params: CreateSampleParams): TrafficSample => {
  const { timestampMs, ...rest } = params;
  return { ...rest, timestamp: new Date(timestampMs).toISOString(), requestId: generateOpaqueId() };
};
