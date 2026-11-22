import { describe, expect, it } from "vite-plus/test";

import { createTextField } from "@/libs/query-expression";

import { definePageQuery } from "./definePageQuery";
import { searchString } from "./searchString";
import { toPageParams } from "./toPageParams";
import { withSearchParams } from "./withSearchParams";

const query = withSearchParams(
  definePageQuery({
    fields: [createTextField({ name: "query", label: "", placeholder: "" })],
  }),
  { traceId: searchString },
);

const window = { from: "2026-09-25T00:00:00.000Z", to: "2026-09-25T01:00:00.000Z" };

describe("toPageParams", () => {
  it("should carry extra search params next to the fields and the window", () => {
    expect(
      toPageParams({ query, search: query.schema.parse({ query: "cart", traceId: "t1" }), window }),
    ).toEqual({ ...window, query: "cart", traceId: "t1" });
  });

  it("should not let the raw search override the resolved window", () => {
    expect(
      toPageParams({
        query,
        search: query.schema.parse({ from: "2020-01-01T00:00:00.000Z", range: "7d" }),
        window,
      }),
    ).toMatchObject(window);
  });
});
