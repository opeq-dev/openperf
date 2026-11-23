import spec from "../../../../web/openapi.json";
import { API_SERVER } from "./constants";
import { isApiDocument } from "./isApiDocument";

interface ApiSpec {
  components: { schemas: Record<string, unknown>; securitySchemes: Record<string, unknown> };
  info: { description?: string; title: string; version: string };
  openapi: string;
  paths: Record<string, Record<string, unknown>>;
}

export const buildApiDocument = () => {
  const source: ApiSpec = spec;
  const document: unknown = JSON.parse(
    JSON.stringify({
      openapi: source.openapi,
      info: source.info,
      servers: [API_SERVER],
      paths: Object.fromEntries(
        Object.entries(source.paths).filter(([path]) => !path.startsWith("/api/auth/")),
      ),
      components: {
        schemas: source.components.schemas,
        securitySchemes: source.components.securitySchemes,
      },
    }),
    (key, value: unknown) => {
      return (key === "minimum" || key === "maximum") &&
        typeof value === "number" &&
        Math.abs(value) === Number.MAX_SAFE_INTEGER
        ? undefined
        : value;
    },
  );

  if (!isApiDocument(document)) {
    throw new TypeError("The API document is not an OpenAPI document.");
  }

  return document;
};
