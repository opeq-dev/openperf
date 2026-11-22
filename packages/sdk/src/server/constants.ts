import {
  hostDetector,
  osDetector,
  processDetector,
  resourceAttributesEnvDetector,
  type ResourceDetector,
  serviceInstanceIdDetector,
} from "@opentelemetry/resources";

export const EXIT_FLUSH_TIMEOUT_MS = 2000;

export const OTEL_API_GLOBAL_KEY: unique symbol = Symbol.for("opentelemetry.js.api.1");

export const RESOURCE_DETECTORS: readonly ResourceDetector[] = [
  serviceInstanceIdDetector,
  processDetector,
  hostDetector,
  osDetector,
  resourceAttributesEnvDetector,
];

export const WARM_UP_MODULES: readonly string[] = ["node:https", "node:http"];
