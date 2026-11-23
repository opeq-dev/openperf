export interface BreadcrumbRequest {
  durationMs: null | number;
  host: string;
  method: string;
  path: string;
  spanId: null | string;
  status: null | number;
  traceId: null | string;
}
