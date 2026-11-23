import type { Document } from "fumadocs-openapi";

export const isApiDocument = (value: unknown): value is Document => {
  return typeof value === "object" && value !== null && "openapi" in value && "paths" in value;
};
