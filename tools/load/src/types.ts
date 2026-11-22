export interface ApiPlan {
  durationSeconds: number;
  rate: number;
}

export interface ApiResult {
  dropped: number;
  endpoints: EndpointResult[];
  limited: number;
  plan: ApiPlan;
}

export interface ApiTarget {
  apiUrl: string;
  cookie: string;
  organizationId: string;
}

export interface ClickhouseTarget {
  database: string;
  password: string;
  url: string;
  user: string;
}

export interface EndpointResult {
  failed: number;
  latencyMs: LatencyMs;
  name: string;
  requests: number;
}

export interface ErrorKind {
  message: string;
  stacktrace: string;
  type: string;
}

export interface LoadTarget {
  clickhouse: ClickhouseTarget;
  ingestUrl: string;
  projectKey: string;
  workerErrorsUrl: null | string;
}

export interface QueueSource {
  detail: "errorIntake" | "queues";
  url: string;
}

export interface StepPlan {
  batch: number;
  durationSeconds: number;
  errorRate: number;
  rate: number;
}

export interface StepResult {
  accepted: { errors: number; logs: number; spans: number };
  drainMs: null | number;
  dropped: number;
  errorIntakePeak: null | QueuePeak;
  failed: number;
  latencyMs: LatencyMs;
  peak: QueuePeak;
  plan: StepPlan;
  shed: number;
  stored: { errors: StoredCount; logs: StoredCount; spans: StoredCount };
}

interface LatencyMs {
  p50: number;
  p95: number;
  p99: number;
}

interface QueuePeak {
  lagMs: number;
  pending: number;
}

interface StoredCount {
  distinct: number;
  stored: number;
}
