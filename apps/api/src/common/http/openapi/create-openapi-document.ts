import { type INestApplication, RequestMethod, type Type } from "@nestjs/common";
import { METHOD_METADATA, PATH_METADATA } from "@nestjs/common/constants";
import { ModulesContainer, Reflector } from "@nestjs/core";
import { DocumentBuilder, type OpenAPIObject, SwaggerModule } from "@nestjs/swagger";

import { AllowApiToken } from "../../auth/access/allow-api-token.decorator";
import { Public } from "../../auth/access/public.decorator";

type Handler = (...args: never[]) => unknown;

type SecurityRequirement = Record<string, string[]>;

const getOperationId = (controllerKey: string, methodKey: string) => {
  const controller = controllerKey.replace(/Controller$/u, "");
  return `${controller[0]?.toLowerCase() ?? ""}${controller.slice(1)}${methodKey[0]?.toUpperCase() ?? ""}${methodKey.slice(1)}`;
};

const getRouteSecurity = (
  reflector: Reflector,
  targets: [Handler, Type],
): SecurityRequirement[] => {
  if (reflector.getAllAndOverride(Public, targets)) {
    return [];
  }

  return reflector.getAllAndOverride(AllowApiToken, targets)
    ? [{ bearer: [] }, { cookie: [] }]
    : [{ cookie: [] }];
};

const collectRouteSecurity = (app: INestApplication) => {
  const reflector = app.get(Reflector);

  return new Map(
    Array.from(app.get(ModulesContainer).values())
      .flatMap((moduleRef) =>
        Array.from(moduleRef.controllers.values(), ({ metatype }) => metatype),
      )
      .filter((controller): controller is Type => typeof controller === "function")
      .flatMap((controller) => {
        return Object.values(Object.getOwnPropertyDescriptors(controller.prototype))
          .map((descriptor): unknown => descriptor.value)
          .filter((value): value is Handler => {
            return (
              typeof value === "function" && reflector.get(METHOD_METADATA, value) !== undefined
            );
          })
          .map((handler): [string, SecurityRequirement[]] => {
            const path = [controller, handler]
              .map((target) => {
                return reflector.get<string>(PATH_METADATA, target).replaceAll(/^\/|\/$/gu, "");
              })
              .filter(Boolean)
              .join("/")
              .replaceAll(/:([^/]+)/gu, "{$1}");

            return [
              `${RequestMethod[reflector.get<RequestMethod>(METHOD_METADATA, handler)].toLowerCase()} /${path}`,
              getRouteSecurity(reflector, [handler, controller]),
            ];
          });
      }),
  );
};

const HTTP_METHODS = new Set(["get", "post", "put", "patch", "delete", "options", "head"]);

const applyRouteSecurity = (
  document: OpenAPIObject,
  securityByRoute: Map<string, SecurityRequirement[]>,
): OpenAPIObject => {
  return {
    ...document,
    paths: Object.fromEntries(
      Object.entries(document.paths).map(([path, pathItem]) => {
        return [
          path,
          Object.fromEntries(
            Object.entries(pathItem).map(([method, operation]) => {
              const security = HTTP_METHODS.has(method)
                ? securityByRoute.get(`${method} ${path}`)
                : undefined;

              return [
                method,
                security && typeof operation === "object" && operation !== null
                  ? { ...operation, security }
                  : operation,
              ];
            }),
          ),
        ];
      }),
    ),
  };
};

const compareByName = ([left]: [string, unknown], [right]: [string, unknown]) =>
  left.localeCompare(right);

const sortDocument = (document: OpenAPIObject): OpenAPIObject => {
  return {
    ...document,
    paths: Object.fromEntries(Object.entries(document.paths).toSorted(compareByName)),
    ...(document.components?.schemas
      ? {
          components: {
            ...document.components,
            schemas: Object.fromEntries(
              Object.entries(document.components.schemas).toSorted(compareByName),
            ),
          },
        }
      : {}),
  };
};

export const createOpenApiDocument = (app: INestApplication): OpenAPIObject => {
  const config = new DocumentBuilder()
    .setTitle("OpenPerf API")
    .setDescription("The OpenPerf dashboard API.")
    .setVersion("1.0.0")
    .addCookieAuth("better-auth.session_token", {
      type: "apiKey",
      in: "cookie",
      name: "better-auth.session_token",
      description: "Dashboard session cookie",
    })
    .addBearerAuth({
      type: "http",
      scheme: "bearer",
      bearerFormat: "opaque",
      description: "Organization API token (opt_…)",
    })
    .build();

  return sortDocument(
    applyRouteSecurity(
      SwaggerModule.createDocument(app, config, { operationIdFactory: getOperationId }),
      collectRouteSecurity(app),
    ),
  );
};
