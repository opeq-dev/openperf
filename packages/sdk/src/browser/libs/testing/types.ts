import type { NormalizedError, NormalizedSpan } from "@openperf/server/otlp";

import type { FetchLike, TransportRequest } from "../../types";
import type { BrowserClient } from "../client";

export interface FakeFetch {
  fetch: FetchLike;
  requests: FakeRequest[];
}

export interface FakeRequest extends TransportRequest {
  url: string;
}

export interface ReplaySegment {
  events: unknown;
  header: unknown;
}

export interface TestClient {
  client: BrowserClient;
  readExport: () => Promise<TestExport>;
  requests: FakeRequest[];
}

export interface TestExport {
  logErrors: NormalizedError[];
  spanErrors: NormalizedError[];
  spans: NormalizedSpan[];
}
