import type { DemoService } from "@openperf/server/ingest";

export interface QueueTemplate {
  consumer: DemoService;
  db: readonly string[];
  destination: string;
  medianMs: number;
  system: string;
}

export interface RpcTemplate {
  db: readonly string[];
  host: string;
  method: string;
  service: string;
  target: DemoService;
}

export interface ServerRouteTemplate {
  cache?: string | undefined;
  db: readonly string[];
  dbSystem?: string | undefined;
  external?: ExternalCallTemplate | undefined;
  failureRate: number;
  incidentSensitive: boolean;
  internal?: string | undefined;
  medianMs: number;
  method: string;
  publishes?: QueueTemplate | undefined;
  repeatedQuery?: string | undefined;
  route: string;
  rpc?: RpcTemplate | undefined;
  service: DemoService;
  weight: number;
}

interface ExternalCallTemplate {
  host: string;
  medianMs: number;
  method: string;
  route: string;
}
export const serverRoutes: readonly ServerRouteTemplate[] = [
  {
    method: "GET",
    route: "/api/products",
    service: "api",
    weight: 26,
    medianMs: 42,
    failureRate: 0.004,
    incidentSensitive: false,
    db: ["SELECT public.products", "SELECT public.product_images"],
  },
  {
    method: "GET",
    route: "/api/products/:id",
    service: "api",
    weight: 18,
    medianMs: 36,
    failureRate: 0.005,
    incidentSensitive: false,
    db: ["SELECT public.products WHERE id", "SELECT public.product_reviews"],
    rpc: {
      target: "inventory",
      host: "inventory.internal:50051",
      service: "inventory.v1.InventoryService",
      method: "GetStock",
      db: ["SELECT public.inventory WHERE id"],
    },
  },
  {
    method: "POST",
    route: "/api/cart",
    service: "api",
    weight: 11,
    medianMs: 24,
    failureRate: 0.006,
    incidentSensitive: false,
    db: ["INSERT public.cart_items"],
  },
  {
    method: "GET",
    route: "/api/cart",
    service: "orders",
    weight: 8,
    medianMs: 19,
    failureRate: 0.003,
    incidentSensitive: false,
    db: ["SELECT public.cart_items"],
  },
  {
    method: "POST",
    route: "/api/checkout",
    service: "orders",
    weight: 9,
    medianMs: 118,
    failureRate: 0.02,
    incidentSensitive: true,
    db: ["INSERT public.orders"],
    external: { host: "api.stripe.com", method: "POST", route: "/charge", medianMs: 96 },
    internal: "authorize request",
    rpc: {
      target: "inventory",
      host: "inventory.internal:50051",
      service: "inventory.v1.InventoryService",
      method: "ReserveStock",
      db: ["UPDATE public.inventory"],
    },
    publishes: {
      consumer: "worker",
      system: "rabbitmq",
      destination: "order.created",
      medianMs: 140,
      db: ["INSERT public.shipments", "UPDATE public.orders"],
    },
  },
  {
    method: "POST",
    route: "/api/payments",
    service: "payments",
    weight: 6,
    medianMs: 205,
    failureRate: 0.03,
    incidentSensitive: true,
    db: ["SELECT public.payment_methods", "INSERT public.charges"],
  },
  {
    method: "GET",
    route: "/api/orders",
    service: "orders",
    weight: 7,
    medianMs: 58,
    failureRate: 0.004,
    incidentSensitive: false,
    db: ["SELECT public.orders", "SELECT public.order_items"],
    repeatedQuery: "SELECT public.order_items",
  },
  {
    method: "GET",
    route: "/api/recommendations",
    service: "api",
    weight: 5,
    medianMs: 92,
    failureRate: 0.008,
    incidentSensitive: false,
    db: [],
    external: { host: "api.recombee.com", method: "GET", route: "/v1/suggestions", medianMs: 61 },
  },
  {
    method: "POST",
    route: "/api/search",
    service: "api",
    weight: 6,
    medianMs: 54,
    failureRate: 0.005,
    incidentSensitive: false,
    db: ["SELECT public.products MATCH"],
  },
  {
    method: "GET",
    route: "/api/session",
    service: "api",
    weight: 4,
    medianMs: 12,
    failureRate: 0.002,
    incidentSensitive: false,
    db: ["SELECT public.sessions"],
    internal: "authorize request",
  },
];
