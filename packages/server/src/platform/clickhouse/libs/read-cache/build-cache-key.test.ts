import { describe, expect, it } from "vite-plus/test";

import { buildCacheKey } from "./build-cache-key";

const sql = "SELECT 1 WHERE a = {a:String} AND b = {b:String}";

describe("buildCacheKey", () => {
  it("should stay stable when parameters arrive in a different order", () => {
    expect(buildCacheKey({ sql, parameters: { a: "1", b: ["x", "y"] } })).toBe(
      buildCacheKey({ sql, parameters: { b: ["x", "y"], a: "1" } }),
    );
  });

  it("should separate two queries that differ only in their text", () => {
    expect(buildCacheKey({ sql, parameters: { a: "1" } })).not.toBe(
      buildCacheKey({ sql: `${sql} `, parameters: { a: "1" } }),
    );
  });

  it("should separate two queries that differ only in a parameter value", () => {
    expect(buildCacheKey({ sql, parameters: { a: "1", b: "2" } })).not.toBe(
      buildCacheKey({ sql, parameters: { a: "1", b: "3" } }),
    );
  });
});
