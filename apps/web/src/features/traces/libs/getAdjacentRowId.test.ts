import { describe, expect, it } from "vite-plus/test";

import { getAdjacentRowId } from "./getAdjacentRowId";

const rows = [{ id: "root" }, { id: "child" }, { id: "leaf" }];

describe("getAdjacentRowId", () => {
  it.each([
    { selectedId: "root", step: 1, expected: "child" },
    { selectedId: "leaf", step: -1, expected: "child" },
    { selectedId: "leaf", step: 1, expected: undefined },
    { selectedId: "root", step: -1, expected: undefined },
    { selectedId: undefined, step: 1, expected: "root" },
    { selectedId: undefined, step: -1, expected: "leaf" },
    { selectedId: "collapsed", step: 1, expected: "root" },
  ] as const)(
    "should move from $selectedId by $step to $expected",
    ({ selectedId, step, expected }) => {
      expect(getAdjacentRowId({ rows, selectedId, step })).toBe(expected);
    },
  );

  it("should return nothing for an empty trace", () => {
    expect(getAdjacentRowId({ rows: [], selectedId: undefined, step: 1 })).toBeUndefined();
  });
});
