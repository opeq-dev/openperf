import type { IncomingHttpHeaders } from "node:http";

import type { NormalizedError, NormalizedSpan } from "@openperf/server/otlp";

export interface ExitedProcess {
  code: null | number;
  signal: null | string;
  stdout: string;
}

export interface OtlpReceiver {
  close(): void;
  dsn: string;
  findSpan(urlPath: string): Promise<NormalizedSpan | undefined>;
  readExport(): Promise<OtlpExport>;
}

export interface ReceivedRequest {
  body: Uint8Array;
  headers: IncomingHttpHeaders;
  path: string;
}

interface OtlpExport {
  headers: IncomingHttpHeaders[];
  logErrors: NormalizedError[];
  spanErrors: NormalizedError[];
  spans: NormalizedSpan[];
}
