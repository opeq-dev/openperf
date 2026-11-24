import { describe, expect, it } from "bun:test";

import type { QueryFieldSchema } from "../fields";
import { normalizeFilterValue } from "./normalizeFilterValue";

const status: QueryFieldSchema = {
  kind: "multi",
  name: "status",
  label: "Status",
  defaultValues: ["unresolved", "regressed"],
};
const level: QueryFieldSchema = { kind: "multi", name: "level", label: "Level" };
const query: QueryFieldSchema = { kind: "text", name: "query", label: "Search", placeholder: "" };

const cases: {
  expected: string | string[] | undefined;
  field: QueryFieldSchema;
  name: string;
  value: string | string[];
}[] = [
  {
    name: "drop the defaults in any order",
    field: status,
    value: ["regressed", "unresolved"],
    expected: undefined,
  },
  {
    name: "keep an explicit empty selection over defaults",
    field: status,
    value: [],
    expected: [],
  },
  {
    name: "keep a selection that covers only part of the defaults",
    field: status,
    value: ["unresolved"],
    expected: ["unresolved"],
  },
  {
    name: "drop an empty selection without defaults",
    field: level,
    value: [],
    expected: undefined,
  },
  {
    name: "keep a selection without defaults",
    field: level,
    value: ["error"],
    expected: ["error"],
  },
  { name: "drop empty text", field: query, value: "", expected: undefined },
  { name: "keep text", field: query, value: "timeout", expected: "timeout" },
];

describe("normalizeFilterValue", () => {
  it.each(cases)("should $name", ({ field, value, expected }) => {
    expect(normalizeFilterValue({ field, value })).toEqual(expected);
  });
});
