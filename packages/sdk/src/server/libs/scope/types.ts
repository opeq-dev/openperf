import type { Span as RecordedSpan } from "@opentelemetry/sdk-trace";

import type { Scope } from "../../../core";

export interface ScopeEntry {
  root: RecordedSpan;
  scope: Scope;
}
