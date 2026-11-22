import {
  type DynamicModule,
  type ForwardReference,
  RequestMethod,
  type Type,
} from "@nestjs/common";
import {
  METHOD_METADATA,
  MODULE_METADATA,
  PATH_METADATA,
  ROUTE_ARGS_METADATA,
} from "@nestjs/common/constants";
import { Reflector } from "@nestjs/core";
import { describe, expect, it } from "vite-plus/test";

import { AppModule } from "./app.module";
import { Access, AllowApiToken, Public } from "./common/auth";

type Handler = (...args: never[]) => unknown;

type ModuleEntry =
  | DynamicModule
  | ForwardReference<() => ModuleEntry>
  | Promise<DynamicModule>
  | Type;

const reflector = new Reflector();

const isHandler = (value: unknown): value is Handler =>
  typeof value === "function" && reflector.get(METHOD_METADATA, value) !== undefined;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const hasApiTokenActor = (controller: Type, name: string) => {
  const parameters: unknown = Reflect.getMetadata(ROUTE_ARGS_METADATA, controller, name);

  return (
    isRecord(parameters) &&
    Object.values(parameters).some(
      (parameter) =>
        isRecord(parameter) && isRecord(parameter.data) && parameter.data.apiToken === true,
    )
  );
};

const collectControllers = async (
  entry: ModuleEntry,
  visited: Set<DynamicModule | Type>,
): Promise<Type[]> => {
  const resolved = await entry;

  if ("forwardRef" in resolved) {
    return collectControllers(resolved.forwardRef(), visited);
  }

  if (visited.has(resolved)) {
    return [];
  }

  visited.add(resolved);

  const [module, dynamic] = "module" in resolved ? [resolved.module, resolved] : [resolved, null];
  const imports = [
    ...(reflector.get<ModuleEntry[] | undefined>(MODULE_METADATA.IMPORTS, module) ?? []),
    ...(dynamic?.imports ?? []),
  ];

  return [
    ...(reflector.get<Type[] | undefined>(MODULE_METADATA.CONTROLLERS, module) ?? []),
    ...(dynamic?.controllers ?? []),
    ...(await Promise.all(imports.map((child) => collectControllers(child, visited)))).flat(),
  ];
};

const controllers = await collectControllers(AppModule, new Set());

const routes = controllers.flatMap((controller) =>
  Object.entries(Object.getOwnPropertyDescriptors(controller.prototype))
    .map(([name, descriptor]): [string, unknown] => [name, descriptor.value])
    .filter((entry): entry is [string, Handler] => isHandler(entry[1]))
    .map(([name, handler]) => {
      const targets = [handler, controller];
      const path = [controller, handler]
        .map((target) => reflector.get<string>(PATH_METADATA, target).replaceAll(/^\/|\/$/gu, ""))
        .filter(Boolean)
        .join("/");

      return {
        route: `${RequestMethod[reflector.get<RequestMethod>(METHOD_METADATA, handler)]} /${path}`,
        access: reflector.getAllAndOverride(Public, targets)
          ? "public"
          : reflector.getAllAndOverride(Access, targets),
        allowsApiToken: reflector.getAllAndOverride(AllowApiToken, targets) ?? false,
        actsForApiToken: hasApiTokenActor(controller, name),
      };
    }),
);

const listRoutes = (predicate: (item: (typeof routes)[number]) => boolean) =>
  routes
    .filter((item) => predicate(item))
    .map((item) => item.route)
    .toSorted();

describe("AppModule", () => {
  it("should declare access on every route", () => {
    expect(listRoutes((item) => item.access === undefined)).toEqual([]);
  });

  it("should change data at the read level only for error status and alert subscriptions", () => {
    expect(listRoutes((item) => item.access === "read" && !item.route.startsWith("GET "))).toEqual([
      "DELETE /api/v1/alert-rules/:id/subscription",
      "PATCH /api/v1/errors/status",
      "PUT /api/v1/alert-rules/:id/subscription",
    ]);
  });

  it("should skip the organization check only on the integration callback, the MCP organization list and the user avatar", () => {
    expect(listRoutes((item) => item.access === "authenticated")).toEqual([
      "DELETE /api/v1/users/me/avatar",
      "GET /api/v1/integrations/:provider/callback",
      "GET /api/v1/mcp-settings/organizations",
      "PUT /api/v1/users/me/avatar",
    ]);
  });

  it("should accept api tokens only on project, release, source map and hidden environment routes", () => {
    expect(listRoutes((item) => item.allowsApiToken)).toEqual([
      "DELETE /api/v1/projects/:id",
      "DELETE /api/v1/releases/:id",
      "GET /api/v1/projects",
      "GET /api/v1/releases",
      "GET /api/v1/releases/:id",
      "GET /api/v1/releases/:id/deploys",
      "GET /api/v1/releases/:id/health",
      "GET /api/v1/releases/:id/issues",
      "GET /api/v1/releases/:id/series",
      "GET /api/v1/releases/lookup",
      "GET /api/v1/releases/versions",
      "PATCH /api/v1/projects/:id",
      "POST /api/v1/projects",
      "POST /api/v1/projects/:projectId/releases/:version/source-maps",
      "POST /api/v1/releases/:id/deploys",
      "PUT /api/v1/environments/hidden",
      "PUT /api/v1/releases/by-version/:version/projects/:projectId",
    ]);
  });

  it("should accept api tokens on every route whose actor can be an api token", () => {
    expect(listRoutes((item) => item.actsForApiToken && !item.allowsApiToken)).toEqual([]);
  });
});
