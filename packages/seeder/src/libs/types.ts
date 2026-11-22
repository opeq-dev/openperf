import type { DemoService } from "@openperf/server/ingest";
import type { RequestContext, SpanKind } from "@openperf/server/otlp";
import type { Platform, Severity } from "@openperf/shared";

import type { BrowserRouteTemplate } from "./browser-routes";
import type { SeedPlatform } from "./constants";
import type { ErrorTemplate } from "./error-templates";
import type { ServerRouteTemplate } from "./server-routes";
import type { SourceBundle } from "./source-maps";

export type Attributes = Record<string, AttributeValue>;

export type AttributeValue =
  | { readonly [key: string]: AttributeValue }
  | boolean
  | number
  | readonly AttributeValue[]
  | string;

export type ChildRole = "cache" | "db" | "function" | "http" | "queue" | "rpc";

export interface ChildSpec {
  dbSystem?: string | undefined;
  downstream?: ((draft: SpanDraft) => SpanDraft[]) | undefined;
  httpStatusCode?: number | undefined;
  role: ChildRole;
  share: number;
  span: { attributes?: Attributes; kind: SpanKind; name: string };
}

export interface ErrorDefinition extends ErrorTemplate {
  culprit: null | string;
  fingerprint: string;
}

export interface ErrorOccurrence {
  atMs: number;
  context: RequestContext;
  definition: ErrorDefinition;
  environment: string;
  errorId: string;
  message: string;
  requestId: string;
  sample: null | TrafficSample;
  service: DemoService;
  stack: null | string;
  user: null | ScenarioUser;
}

export interface LogDraft {
  attributes: Attributes;
  body: string;
  observedMs: number;
  resource: SeedResource;
  scope: string;
  severity: Severity;
  spanId: null | string;
  timestampMs: number;
  traceId: null | string;
}

export interface OrganizationRelease {
  deployedAt: Date;
  required: boolean;
  version: string;
}

export interface RequestTarget {
  failureRate: number;
  host: string;
  medianMs: number;
  method: string;
  path: string;
  weight: number;
}

export interface SampleErrorOverrides {
  handled?: boolean | undefined;
  message?: string | undefined;
  stack?: null | string | undefined;
  type?: string | undefined;
}

export interface Scenario {
  apiOrigin: string;
  browserRoutes: readonly BrowserRouteTemplate[];
  bundle: SourceBundle;
  errors: readonly ErrorDefinition[];
  products: string[];
  profile: ScenarioProfile;
  releases: readonly ScenarioRelease[];
  requestTargets: readonly RequestTarget[];
  serverRoutes: readonly ServerRouteTemplate[];
  users: ScenarioUser[];
  webOrigin: string;
}

export interface ScenarioRelease {
  deployedAt: Date;
  releaseVersion: string;
  version: string;
}

export interface ScenarioUser {
  email: string;
  id: string;
  name: string;
}

export type SeedProgress =
  | {
      batch: number;
      batches: number;
      errors: number;
      from: Date;
      logs: number;
      spans: number;
      to: Date;
      type: "batch";
    }
  | { projects: number; type: "reset" }
  | { rows: number; type: "estimate" };

export type SeedProjects = Record<DemoService, string>;

export interface SeedResource {
  attributes: Record<string, string>;
  service: DemoService;
}

export interface SeedSummary {
  days: number;
  errors: number;
  groups: number;
  ignored: number;
  logs: number;
  organizationName: string;
  platform: SeedPlatform;
  projects: number;
  regressed: boolean;
  releases: number;
  resolved: number;
  sourceMaps: number;
  spans: number;
}

export interface SpanCommon {
  resource: SeedResource;
  traceId: string;
  user: null | ScenarioUser;
}

export interface SpanDraft {
  attributes: Attributes;
  endMs: number;
  events: SpanEventDraft[];
  kind: SpanKind;
  name: string;
  parentSpanId: null | string;
  resource: SeedResource;
  spanId: string;
  startMs: number;
  status: "error" | "ok" | "unset";
  statusMessage: null | string;
  traceId: string;
}

export interface TelemetryDraft {
  logs: LogDraft[];
  occurrences: ReadonlyMap<string, ErrorOccurrence>;
  spans: SpanDraft[];
}

export type ThirdPartyTemplate = { paths: readonly string[] } & Omit<RequestTarget, "path">;

export interface TrafficSample {
  durationMs: number;
  environment: string;
  httpRoute: string;
  ok: boolean;
  platform: Platform;
  requestId: string;
  rootSpanId: string;
  service: DemoService;
  status: number;
  timestamp: string;
  traceId: string;
  transaction: string;
  urlPath: string;
  user: null | ScenarioUser;
}

export interface VitalWeights {
  fair: number;
  good: number;
  poor: number;
}

interface ScenarioProfile {
  clientErrorRate: number;
  failureScale: number;
  latencyScale: number;
  trafficScale: number;
  vitals: VitalWeights;
}

interface SpanEventDraft {
  atMs: number;
  attributes: Attributes;
  name: string;
}
