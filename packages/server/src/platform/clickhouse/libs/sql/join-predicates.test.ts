import { describe, expect, it } from "vite-plus/test";

import { joinPredicates } from "./join-predicates";

describe("joinPredicates", () => {
  it("should wrap each predicate in parentheses when joining", () => {
    expect(
      joinPredicates([
        { sql: "a = {a:String}", parameters: {} },
        { sql: "b < 1 OR c > 2", parameters: {} },
      ]).sql,
    ).toBe("(a = {a:String}) AND (b < 1 OR c > 2)");
  });

  it("should skip null and empty predicates", () => {
    expect(
      joinPredicates([null, { sql: "", parameters: {} }, { sql: "a = 1", parameters: {} }]).sql,
    ).toBe("(a = 1)");
  });

  it("should return empty sql when nothing is present", () => {
    expect(joinPredicates([null])).toEqual({ sql: "", parameters: {} });
  });

  it("should merge parameters of every predicate", () => {
    expect(
      joinPredicates([
        { sql: "a = {a:String}", parameters: { a: "x" } },
        { sql: "b IN {b:Array(String)}", parameters: { b: ["y"] } },
      ]).parameters,
    ).toEqual({ a: "x", b: ["y"] });
  });
});
