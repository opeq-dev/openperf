import { describe, expect, it } from "vite-plus/test";

import { buildApiDocument } from "./buildApiDocument";

interface ApiOperation {
  description?: unknown;
  security?: unknown;
  summary?: unknown;
  tags?: unknown;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const listOperations = () => {
  return Object.entries(buildApiDocument().paths ?? {}).flatMap(([path, item]) => {
    return Object.entries<unknown>(item ?? {})
      .filter((entry): entry is [string, ApiOperation] => isRecord(entry[1]))
      .map(([method, operation]) => ({
        route: `${method.toUpperCase()} ${path}`,
        operation,
      }));
  });
};

describe("buildApiDocument", () => {
  it("should exclude Better Auth endpoints and include all API routes", () => {
    const paths = Object.keys(buildApiDocument().paths ?? {});
    expect(paths.length).toBeGreaterThan(0);
    expect(paths.some((path) => path.startsWith("/api/auth/"))).toBe(false);
  });

  it("should provide summary, description, tags and security on every operation", () => {
    const incomplete = listOperations()
      .filter(({ operation }) => {
        return (
          typeof operation.summary !== "string" ||
          operation.summary.length === 0 ||
          typeof operation.description !== "string" ||
          operation.description.length === 0 ||
          !Array.isArray(operation.tags) ||
          operation.tags.length === 0 ||
          !Array.isArray(operation.security)
        );
      })
      .map(({ route }) => route);

    expect(incomplete).toEqual([]);
  });

  it("should drop the safe integer bounds that distort response examples", () => {
    expect(JSON.stringify(buildApiDocument())).not.toContain(String(Number.MAX_SAFE_INTEGER));
  });
});
