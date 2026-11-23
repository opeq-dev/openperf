import { type INestApplication, RequestMethod, type Type } from "@nestjs/common";
import { METHOD_METADATA } from "@nestjs/common/constants";
import { MetadataScanner, ModulesContainer, Reflector } from "@nestjs/core";
import {
  DECORATORS,
  DocumentBuilder,
  type OpenAPIObject,
  type OperationObject,
  type PathItemObject,
  type SecurityRequirementObject,
  SwaggerModule,
} from "@nestjs/swagger";
import { mapValues } from "radashi";

import { AllowApiToken } from "../../auth/access/allow-api-token.decorator";
import { Public } from "../../auth/access/public.decorator";

type Handler = (...args: never[]) => unknown;

interface HandlerSecurity {
  isAll: boolean;
  security: SecurityRequirementObject[];
}

const ALL_HTTP_METHODS = [
  "get",
  "post",
  "put",
  "delete",
  "patch",
  "options",
  "head",
  "search",
  "query",
] as const;

const isOperation = (value: unknown): value is OperationObject => {
  return typeof value === "object" && value !== null && "responses" in value;
};

interface GetOperationIdParams {
  controllerKey: string;
  methodKey: string;
  version?: string | undefined;
}

const getOperationId = ({ controllerKey, methodKey, version }: GetOperationIdParams) => {
  const controller = controllerKey.replace(/Controller$/u, "");
  const base = `${controller[0]?.toLowerCase() ?? ""}${controller.slice(1)}${methodKey[0]?.toUpperCase() ?? ""}${methodKey.slice(1)}`;
  return version ? `${base}_${version}` : base;
};

const getRouteSecurity = (
  reflector: Reflector,
  targets: [Handler, Type],
): SecurityRequirementObject[] => {
  if (reflector.getAllAndOverride(Public, targets)) {
    return [];
  }

  return reflector.getAllAndOverride(AllowApiToken, targets)
    ? [{ bearer: [] }, { cookie: [] }]
    : [{ cookie: [] }];
};

const collectRouteSecurity = (app: INestApplication) => {
  const reflector = app.get(Reflector);
  const scanner = new MetadataScanner();

  const routes = Array.from(app.get(ModulesContainer).values())
    .flatMap((moduleRef) => Array.from(moduleRef.controllers.values(), ({ metatype }) => metatype))
    .filter((controller): controller is Type => typeof controller === "function")
    .flatMap((controller) => {
      const prototype: unknown = controller.prototype;
      if (typeof prototype !== "object" || prototype === null) {
        return [];
      }

      return scanner
        .getAllMethodNames(prototype)
        .map((name): [string, unknown] => [name, Reflect.get(prototype, name)])
        .filter((entry): entry is [string, Handler] => {
          return (
            typeof entry[1] === "function" && reflector.get(METHOD_METADATA, entry[1]) !== undefined
          );
        })
        .map(([name, handler]) => {
          return {
            handlerKey: `${controller.name}.${name}`,
            isAll: reflector.get<RequestMethod>(METHOD_METADATA, handler) === RequestMethod.ALL,
            operationId: reflector.get<OperationObject | undefined>(
              DECORATORS.API_OPERATION,
              handler,
            )?.operationId,
            security: getRouteSecurity(reflector, [handler, controller]),
          };
        });
    });

  return {
    byHandler: new Map<string, HandlerSecurity>(
      routes.map(({ handlerKey, isAll, security }) => [handlerKey, { isAll, security }]),
    ),
    byOperationId: new Map<string, SecurityRequirementObject[]>(
      routes
        .filter((route): route is { operationId: string } & typeof route => {
          return route.operationId !== undefined;
        })
        .map(({ operationId, security }) => [operationId, security]),
    ),
  };
};

const applyRouteSecurity = (
  document: OpenAPIObject,
  securityByOperationId: Map<string, SecurityRequirementObject[]>,
): OpenAPIObject => {
  return {
    ...document,
    paths: mapValues(document.paths, (pathItem): PathItemObject => {
      return Object.fromEntries(
        Object.entries(pathItem).map(([key, value]) => {
          if (!isOperation(value)) {
            return [key, value];
          }

          const security =
            value.operationId === undefined
              ? undefined
              : securityByOperationId.get(value.operationId);

          if (!security) {
            throw new Error(`Missing OpenAPI security for operation "${value.operationId ?? key}"`);
          }

          return [key, { ...value, security }];
        }),
      );
    }),
  };
};

const compareByName = ([left]: [string, unknown], [right]: [string, unknown]) => {
  return left.localeCompare(right);
};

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

  const { byHandler, byOperationId } = collectRouteSecurity(app);

  const document = SwaggerModule.createDocument(app, config, {
    operationIdFactory: (...[controllerKey, methodKey, version]) => {
      const operationId = getOperationId({ controllerKey, methodKey, version });
      const entry = byHandler.get(`${controllerKey}.${methodKey.replace(/\[\d+\]$/u, "")}`);

      if (entry) {
        byOperationId.set(operationId, entry.security);
        if (entry.isAll) {
          for (const method of ALL_HTTP_METHODS) {
            byOperationId.set(`${operationId}_${method}`, entry.security);
          }
        }
      }

      return operationId;
    },
  });

  return sortDocument(applyRouteSecurity(document, byOperationId));
};
