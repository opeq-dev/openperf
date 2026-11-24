import { describe, expect, it } from "bun:test";

import { cursorPaging } from "./cursorPaging";

describe("cursorPaging", () => {
  it.each([
    { name: "continue from the next cursor", nextCursor: "c2", expected: "c2" },
    { name: "stop without a next cursor", nextCursor: null, expected: undefined },
  ])("should $name", ({ nextCursor, expected }) => {
    expect(cursorPaging.getNextPageParam({ nextCursor })).toBe(expected);
  });
});
