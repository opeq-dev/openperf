import { faker } from "@faker-js/faker/locale/en";
import type { DemoService } from "@openperf/server/ingest";
import {
  ATTR_DB_OPERATION_NAME,
  ATTR_DB_SYSTEM_NAME,
  ATTR_HTTP_REQUEST_METHOD,
  ATTR_SERVER_ADDRESS,
  ATTR_URL_FULL,
  ATTR_URL_TEMPLATE,
  CACHE_ATTR,
} from "@openperf/shared/attributes";
import { clamp, sum } from "radashi";

import { buildDbAttributes } from "./build-db-attributes";
import { buildQueueSpec } from "./build-queue-spec";
import { buildRpcSpec } from "./build-rpc-spec";
import { createSpanDraft } from "./create-span-draft";
import { generateRandomHex } from "./generate-random-hex";
import { pickChildOutcome } from "./pick-child-outcome";
import type { ServerRouteTemplate } from "./server-routes";
import type { ChildSpec, SeedResource, SpanCommon, SpanDraft } from "./types";

const cacheKeyOf = (name: string) =>
  (name.split(" ")[1] ?? name).replace(":id", `:${faker.number.int({ min: 1, max: 999 })}`);

const dbSpecOf = (name: string, system: string): ChildSpec => ({
  role: "db",
  share: 1,
  dbSystem: system,
  span: { name, kind: "client", attributes: buildDbAttributes({ name, system }) },
});

const listChildSpecs = (params: CreateChildSpansParams): ChildSpec[] => {
  const { route } = params;
  const system = route.dbSystem ?? "postgresql";

  return [
    ...(route.cache
      ? [
          {
            role: "cache",
            share: 0.15,
            dbSystem: "redis",
            span: {
              name: route.cache,
              kind: "client",
              attributes: {
                [ATTR_DB_SYSTEM_NAME]: "redis",
                [ATTR_DB_OPERATION_NAME]: "GET",
                [ATTR_SERVER_ADDRESS]: "redis.internal",
                [CACHE_ATTR.hit]: faker.datatype.boolean(0.8),
                [CACHE_ATTR.key]: cacheKeyOf(route.cache),
              },
            },
          } satisfies ChildSpec,
        ]
      : []),
    ...route.db
      .filter((name) => name !== route.repeatedQuery)
      .map((name) => dbSpecOf(name, system)),
    ...(route.repeatedQuery
      ? Array.from({ length: faker.number.int({ min: 3, max: 8 }) }, () => ({
          ...dbSpecOf(route.repeatedQuery ?? "", system),
          share: 0.2,
        }))
      : []),
    ...(route.external
      ? [
          {
            role: "http",
            share: 1.4,
            httpStatusCode: 200,
            span: {
              name: route.external.method,
              kind: "client",
              attributes: {
                [ATTR_URL_FULL]: `https://${route.external.host}${route.external.route}`,
                [ATTR_URL_TEMPLATE]: route.external.route,
                [ATTR_SERVER_ADDRESS]: route.external.host,
                [ATTR_HTTP_REQUEST_METHOD]: route.external.method,
              },
            },
          } satisfies ChildSpec,
        ]
      : []),
    ...(route.rpc ? [buildRpcSpec({ ...params, rpc: route.rpc })] : []),
    ...(route.publishes ? [buildQueueSpec({ ...params, queue: route.publishes })] : []),
    ...(route.internal
      ? [
          {
            role: "function",
            share: 0.3,
            span: { name: route.internal, kind: "internal" },
          } satisfies ChildSpec,
        ]
      : []),
  ];
};

interface CreateChildSpansParams {
  common: SpanCommon;
  durationMs: number;
  incident: boolean;
  resourceFor: (service: DemoService) => SeedResource;
  rootSpanId: string;
  route: ServerRouteTemplate;
  startMs: number;
}

export const createChildSpans = (params: CreateChildSpansParams): SpanDraft[] => {
  const specs = listChildSpecs(params);
  const gaps = specs.map(() => 1 + faker.number.int(2));
  const gapTotal = sum(gaps);
  const lead = clamp(params.durationMs - specs.length - gapTotal - 1, 1, 2 + faker.number.int(6));
  const budget = Math.max(specs.length, params.durationMs - lead - gapTotal - 2 - specs.length);
  const shares = specs.map((spec) => spec.share * faker.number.float({ min: 0.7, max: 1.3 }));
  const shareTotal = sum(shares);
  let cursor = lead;

  return specs.flatMap((spec, index) => {
    const childMs = Math.max(1, Math.round((budget * (shares[index] ?? 0)) / shareTotal));
    const atMs = Math.min(params.startMs + cursor, params.startMs + params.durationMs - 1);
    const endMs = Math.min(atMs + childMs, params.startMs + params.durationMs);
    cursor += childMs + (gaps[index] ?? 0);

    const outcome = pickChildOutcome({
      role: spec.role,
      dbSystem: spec.dbSystem,
      httpStatusCode: spec.httpStatusCode,
      incident: params.incident,
    });

    const draft = createSpanDraft({
      common: params.common,
      span: {
        ...spec.span,
        spanId: generateRandomHex(16),
        parentSpanId: params.rootSpanId,
        startMs: atMs,
        endMs: Math.max(atMs + 1, endMs),
        status: outcome.status,
        statusMessage: outcome.statusMessage,
        attributes: { ...spec.span.attributes, ...outcome.attributes },
      },
    });

    return spec.downstream ? [draft].concat(spec.downstream(draft)) : [draft];
  });
};
