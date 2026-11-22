import { describe, expect, it } from "vite-plus/test";

import type { QueryFieldSchema } from "../fields";
import { readFilters } from "./readFilters";

const fields: QueryFieldSchema[] = [
  { kind: "text", name: "query", label: "Search", placeholder: "" },
  { kind: "multi", name: "status", label: "Status", defaultValues: ["unresolved"] },
  { kind: "multi", name: "level", label: "Level" },
];

describe("readFilters", () => {
  it("should fall back to default values when the search has none", () => {
    expect(readFilters({ fields, search: {} })).toEqual({
      query: "",
      status: ["unresolved"],
      level: [],
    });
  });

  it("should keep an explicit empty selection over the defaults", () => {
    expect(readFilters({ fields, search: { status: [] } }).status).toEqual([]);
  });

  it("should drop values that are not strings", () => {
    expect(readFilters({ fields, search: { query: "x", level: ["error", 1] } })).toEqual({
      query: "x",
      status: ["unresolved"],
      level: ["error"],
    });
  });
});
