import { ATTR_SERVICE_VERSION } from "@openperf/shared/attributes";

import type { ErrorEvent } from "../otlp";

export const buildTestErrorEvent = (overrides: Partial<ErrorEvent> = {}): ErrorEvent => ({
  id: "e1",
  projectId: "p1",
  fingerprint: "minified",
  timestamp: "2026-09-01T10:00:00.000Z",
  environment: "production",
  serviceName: "web",
  platform: "browser",
  level: "error",
  handled: false,
  type: "TypeError",
  message: "Cannot read properties of undefined",
  culprit: "a (https://app.test/assets/app.js)",
  stack: "TypeError: boom\n    at a (https://app.test/assets/app.js:1:101)",
  rawStack: null,
  transaction: "/checkout",
  traceId: null,
  spanId: null,
  userId: null,
  attributes: {},
  resourceAttributes: { [ATTR_SERVICE_VERSION]: "1.0.0" },
  breadcrumbs: [],
  ...overrides,
});
