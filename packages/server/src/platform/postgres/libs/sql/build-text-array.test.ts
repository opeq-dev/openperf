import { PgDialect } from "drizzle-orm/pg-core";
import { describe, expect, it } from "vite-plus/test";

import { buildTextArray } from "./build-text-array";

const render = (values: string[]) => new PgDialect().sqlToQuery(buildTextArray(values));

describe("buildTextArray", () => {
  it("should bind all values as a single array parameter", () => {
    const query = render(["a", "b", "c"]);
    expect(query.sql).toBe("$1::text[]");
    expect(query.params).toEqual(['{"a","b","c"}']);
  });

  it("should escape quotes and backslashes inside values", () => {
    expect(render(['x"y', "a\\b"]).params).toEqual(['{"x\\"y","a\\\\b"}']);
  });

  it("should bind an empty array when there are no values", () => {
    expect(render([]).params).toEqual(["{}"]);
  });
});
