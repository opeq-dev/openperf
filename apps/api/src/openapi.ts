import "reflect-metadata";
import { writeFile } from "node:fs/promises";

import { NestFactory } from "@nestjs/core";
import { FastifyAdapter } from "@nestjs/platform-fastify";
import { mapEntries, mapValues } from "radashi";

import { AppModule } from "./app.module";
import { type Auth, AuthToken } from "./common/auth";
import { createOpenApiDocument } from "./common/http";
import { readEnvironment } from "./config";

const write = async (name: string, document: unknown) => {
  const target = new URL(`../../web/${name}`, import.meta.url);
  await writeFile(target, `${JSON.stringify(document, null, 2)}\n`);
  return target.pathname;
};

interface AuthDocument {
  components: { schemas: Record<string, unknown> };
  paths: Record<
    string,
    Partial<Record<"delete" | "get" | "patch" | "post" | "put", AuthOperation | undefined>>
  >;
}

interface AuthOperation {
  operationId?: string | undefined;
}

const toOperationId = (method: string, path: string) =>
  method +
  path
    .split(/[/-]/u)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");

const toOpenApi30 = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map((item) => toOpenApi30(item));
  }

  if (typeof value !== "object" || value === null) {
    return value;
  }

  const dateTime = "format" in value && value.format === "date-time";

  const node = Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => !(dateTime && key === "pattern"))
      .map(([key, item]) => [key, toOpenApi30(item)] as const),
  );

  const type: unknown = node.type;
  const converted =
    Array.isArray(type) && type.includes("null")
      ? {
          ...node,
          type: type.find((item): item is string => typeof item === "string" && item !== "null"),
          nullable: true,
        }
      : node;

  return converted.nullable === true &&
    Array.isArray(converted.enum) &&
    !converted.enum.includes(null)
    ? { ...converted, enum: converted.enum.concat([null]) }
    : converted;
};

const mountAuthPaths = (paths: AuthDocument["paths"]) =>
  mapEntries(paths, (path, operations) => [
    `/api/auth${path}`,
    mapValues(operations, (operation, method) => ({
      ...operation,
      operationId: operation?.operationId ?? toOperationId(method, path),
    })),
  ]);

const generate = async () => {
  const environment = readEnvironment({
    DATABASE_URL: "postgresql://openapi@localhost/openapi",
    REDIS_STATE_URL: "redis://localhost",
    REDIS_CACHE_URL: "redis://localhost",
    CLICKHOUSE_URL: "http://localhost",
    CLICKHOUSE_USER: "openapi",
    CLICKHOUSE_PASSWORD: "openapi",
    CLICKHOUSE_DATABASE: "openapi",
    API_ORIGIN: "http://localhost",
    APP_DASHBOARD_ORIGIN: "http://localhost",
    BETTER_AUTH_SECRET: "0123456789abcdef".repeat(2),
  });

  const app = await NestFactory.create(AppModule.forRoot(environment), new FastifyAdapter(), {
    logger: false,
  });
  const api = createOpenApiDocument(app);
  const auth: AuthDocument = await app.get<Auth>(AuthToken).api.generateOpenAPISchema();

  const target = await write(
    "openapi.json",
    toOpenApi30({
      ...api,
      paths: { ...api.paths, ...mountAuthPaths(auth.paths) },
      components: {
        ...api.components,
        schemas: { ...api.components?.schemas, ...auth.components.schemas },
      },
    }),
  );

  await app.close();
  console.info(`Wrote ${target}`);
};

await generate();
