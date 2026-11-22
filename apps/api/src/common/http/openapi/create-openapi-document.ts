import type { INestApplication } from "@nestjs/common";
import { DocumentBuilder, type OpenAPIObject, SwaggerModule } from "@nestjs/swagger";

const getOperationId = (controllerKey: string, methodKey: string) => {
  const controller = controllerKey.replace(/Controller$/u, "");
  return `${controller[0]?.toLowerCase() ?? ""}${controller.slice(1)}${methodKey[0]?.toUpperCase() ?? ""}${methodKey.slice(1)}`;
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
    .addCookieAuth("better-auth.session_token")
    .addBearerAuth({
      type: "http",
      scheme: "bearer",
      bearerFormat: "opaque",
      description: "Organization API token (opt_…)",
    })
    .build();

  return sortDocument(
    SwaggerModule.createDocument(app, config, { operationIdFactory: getOperationId }),
  );
};
