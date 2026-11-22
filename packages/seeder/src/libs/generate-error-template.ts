import { faker } from "@faker-js/faker/locale/en";
import type { Platform } from "@openperf/shared";

import { browserRoutes } from "./browser-routes";
import type { ErrorProfile, ErrorTemplate } from "./error-templates";
import { serverRoutes } from "./server-routes";

const serverTypes = [
  "TypeError",
  "RangeError",
  "SyntaxError",
  "URIError",
  "AggregateError",
  "PaymentError",
  "HttpError",
  "ValidationError",
  "DatabaseError",
  "TimeoutError",
  "ConnectionError",
  "ConfigurationError",
  "SerializationError",
  "RateLimitError",
  "AuthError",
  "QueueOverflowError",
  "ExportError",
  "CacheError",
  "MigrationError",
  "IntegrityError",
];

const browserTypes = [
  "TypeError",
  "ReferenceError",
  "SyntaxError",
  "ChunkLoadError",
  "NetworkError",
  "SecurityError",
  "DOMException",
  "PromiseRejection",
  "StorageError",
  "HydrationError",
];

const messageTemplates = [
  "Cannot read properties of undefined (reading '{prop}')",
  "Cannot set properties of null (setting '{prop}')",
  "{fn} is not a function",
  "Unexpected token '{token}' in JSON at position {n}",
  "connect {errno} {host}:{port}",
  "read {code}",
  "query failed: {pgcode} ({pgmsg})",
  "Request failed with status code {status}",
  "timeout of {n}ms exceeded",
  "Invalid value for column '{column}'",
  'duplicate key value violates unique constraint "{constraint}"',
  'relation "{table}" does not exist',
  "The operation was aborted",
  "{schema} validation failed at {path}",
  "missing required environment variable {env}",
  "queue is full: {n} pending jobs",
  "checksum mismatch for {asset}",
  "unsupported media type {mime}",
  "rate limit exceeded for {key}",
  "Loading chunk {n} failed",
  "Failed to fetch dynamically imported module: {path}",
  "Unexpected token '<', \"<!doctype \"... is not valid JSON",
  "localStorage is not available: {reason}",
  "Failed to execute '{api}' on '{target}': {reason}",
];

const functionNames = [
  "calculateTotals",
  "parseOrderPayload",
  "fetchRecommendations",
  "serializeCart",
  "validateCoupon",
  "chargeCard",
  "loadProductMedia",
  "hydrateSession",
  "resolveVariant",
  "syncInventory",
  "encodeReceipt",
  "applyDiscount",
  "refreshStock",
  "enqueueJob",
  "decodeToken",
  "mergeCarts",
  "pruneCache",
  "formatInvoice",
  "lookupAddress",
  "estimateShipping",
  "captureAnalytics",
  "renderPrice",
  "submitCheckout",
  "trackImpression",
  "warmCache",
  "normalizeSkus",
  "assertStock",
  "expandVariants",
  "diffPrices",
  "persistGuestCart",
];

const serverModules = [
  "orders/checkout",
  "orders/inventory",
  "orders/receipts",
  "api/cart",
  "api/search",
  "api/catalog",
  "payments/charge",
  "payments/refunds",
  "worker/export",
  "worker/scheduler",
  "common/db",
  "common/http",
  "common/auth",
];

const browserModules = [
  "web/cart",
  "web/catalog",
  "web/checkout",
  "web/framework",
  "web/analytics",
  "web/session",
];

const fileStems = [
  "service",
  "repository",
  "controller",
  "client",
  "mapper",
  "queue",
  "policy",
  "handler",
  "store",
  "utils",
];

const slotFillers: Record<string, () => string> = {
  prop: () =>
    faker.helpers.arrayElement([
      "map",
      "filter",
      "length",
      "id",
      "items",
      "total",
      "then",
      "data",
      "value",
      "rows",
    ]),
  fn: () => faker.helpers.arrayElement(functionNames),
  token: () => faker.helpers.arrayElement(["<", "}", "]", ":", "o"]),
  errno: () => faker.helpers.arrayElement(["ECONNREFUSED", "ETIMEDOUT", "ENOTFOUND", "EAI_AGAIN"]),
  host: () => `${faker.internet.domainWord()}.internal`,
  port: () => faker.helpers.arrayElement(["5432", "6379", "8123", "443"]),
  code: () => faker.helpers.arrayElement(["ECONNRESET", "EPIPE", "ECONNABORTED"]),
  pgcode: () => `22${faker.number.int({ min: 100, max: 999 })}`,
  pgmsg: () =>
    faker.helpers.arrayElement([
      "numeric field overflow",
      "invalid input syntax",
      "value too long",
      "datetime out of range",
    ]),
  status: () =>
    String(faker.helpers.arrayElement([400, 401, 403, 404, 409, 422, 429, 500, 502, 503, 504])),
  n: () => String(faker.number.int({ min: 2, max: 30_000 })),
  column: () => faker.helpers.arrayElement(["price", "quantity", "sku", "created_at", "currency"]),
  constraint: () => `${faker.helpers.arrayElement(["orders", "cart_items", "charges"])}_pkey`,
  table: () => faker.helpers.arrayElement(["order_items", "payment_methods", "coupons"]),
  schema: () => faker.helpers.arrayElement(["cart", "checkout", "search"]),
  path: () =>
    `/app/src/${faker.helpers.arrayElement(serverModules)}/${faker.helpers.arrayElement(fileStems)}.ts`,
  env: () =>
    faker.helpers.arrayElement([
      "PAYMENTS_URL",
      "SESSION_SECRET",
      "DB_POOL_SIZE",
      "FEATURE_SEARCH",
    ]),
  asset: () => `${faker.helpers.arrayElement(browserModules)}.bundle.js`,
  mime: () => faker.helpers.arrayElement(["image/avif", "application/pdf", "text/csv"]),
  key: () => `search:${faker.number.int({ min: 1, max: 99 })}`,
  api: () =>
    faker.helpers.arrayElement(["querySelectorAll", "insertAdjacentHTML", "fetch", "postMessage"]),
  target: () => faker.helpers.arrayElement(["Element", "Document", "DOMTokenList"]),
  reason: () =>
    faker.helpers.arrayElement([
      "the quota was exceeded",
      "the node is detached",
      "the argument is missing",
    ]),
};

const fillMessage = (template: string): string =>
  template.replaceAll(/\{(\w+)\}/gu, (match, slot: string) => {
    const filler = slotFillers[slot];
    return filler ? filler() : match;
  });

interface StackOfParams {
  browser: boolean;
  message: string;
  type: string;
}

const stackOf = (params: StackOfParams): string =>
  [
    `${params.type}: ${params.message}`,
    ...faker.helpers.multiple(
      () => {
        const fn = faker.helpers.arrayElement(functionNames);
        const module = faker.helpers.arrayElement(params.browser ? browserModules : serverModules);
        const stem = faker.helpers.arrayElement(fileStems);
        const extension = params.browser && faker.datatype.boolean(0.3) ? "tsx" : "ts";
        return `    at ${fn} (/app/src/${module}/${stem}.${extension}:${10 + faker.number.int(300)}:${1 + faker.number.int(40)})`;
      },
      { count: { min: 3, max: 6 } },
    ),
    ...(!params.browser && faker.datatype.boolean(0.4)
      ? [
          `    at dispatch (/app/node_modules/${faker.helpers.arrayElement(["bun-router", "postgres", "zod"])}/lib/index.js:${20 + faker.number.int(200)}:17)`,
        ]
      : []),
  ].join("\n");

export const generateErrorTemplate = (index: number): ErrorTemplate => {
  const browser = faker.datatype.boolean(0.25);
  const platform: Platform = browser ? "browser" : "server";

  const service = browser
    ? "web"
    : faker.helpers.arrayElement(["api", "orders", "payments", "worker"] as const);

  const type = faker.helpers.arrayElement(browser ? browserTypes : serverTypes);
  const message = fillMessage(faker.helpers.arrayElement(messageTemplates));

  const profile = faker.helpers.weightedArrayElement([
    { weight: 45, value: "steady" as const },
    { weight: 35, value: "rare" as const },
    { weight: 12, value: "ended" as const },
    { weight: 8, value: "burst" as const },
  ]);

  const rateRange: Record<ErrorProfile, [number, number]> = {
    steady: [0.02, 3],
    rare: [0.05, 0.9],
    ended: [0.5, 6],
    burst: [1, 4],
  };

  const [minPerDay, maxPerDay] = rateRange[profile];

  const tie = browser
    ? {
        transaction: faker.helpers.weightedArrayElement(
          browserRoutes.map((item) => ({ weight: item.weight, value: item.transaction })),
        ),
      }
    : {
        transaction: faker.helpers.weightedArrayElement(
          serverRoutes.map((item) => ({
            weight: item.weight,
            value: `${item.method} ${item.route}`,
          })),
        ),
      };

  return {
    key: `generated-${index}`,
    type,
    message,
    stack: stackOf({ type, message, browser }),
    service,
    platform,
    level: faker.helpers.weightedArrayElement([
      { weight: 70, value: "error" as const },
      { weight: 25, value: "warn" as const },
      { weight: 5, value: "fatal" as const },
    ]),
    handled: faker.helpers.weightedArrayElement([
      { weight: 55, value: false },
      { weight: 35, value: true },
      { weight: 10, value: null },
    ]),
    perDay: minPerDay * Math.exp(faker.number.float() * Math.log(maxPerDay / minPerDay)),
    profile,
    vary: faker.helpers.weightedArrayElement([
      { weight: 60, value: "none" as const },
      { weight: 20, value: "code" as const },
      { weight: 20, value: "path" as const },
    ]),
    tie,
    scaleWithVolume: false,
    endedDaysAgo: 1 + faker.number.int(13),
  };
};
