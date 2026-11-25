export const ROUTES = [
  "/api/v1/items/:id",
  "/api/v1/cart",
  "/api/v1/checkout",
  "/healthz",
  "/api/v1/users/:id/orders",
] as const;

export const RESOURCE_ATTRIBUTES = [
  ["service.name", "checkout"],
  ["service.version", "2026.11.24-3f9c2ab"],
  ["deployment.environment.name", "production"],
  ["telemetry.sdk.language", "nodejs"],
  ["telemetry.sdk.name", "opentelemetry"],
  ["telemetry.sdk.version", "2.1.0"],
  ["host.name", "checkout-7d9f8b6c5-x2x9q"],
  ["k8s.namespace.name", "shop"],
  ["k8s.pod.name", "checkout-7d9f8b6c5-x2x9q"],
  ["cloud.region", "eu-central-1"],
] as const;

export const SCOPE = { name: "openperf-bench", version: "1.0.0" };
