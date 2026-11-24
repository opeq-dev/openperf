import { describe, expect, it } from "bun:test";

import { offsetPaging } from "./offsetPaging";

const page = (size: number) => ({ data: Array.from({ length: size }, (_, index) => index) });

describe("offsetPaging", () => {
  it.each([
    { name: "continue after the loaded rows", total: 5, pages: [page(2), page(2)], expected: 4 },
    {
      name: "stop once every row is loaded",
      total: 4,
      pages: [page(2), page(2)],
      expected: undefined,
    },
  ])("should $name", ({ total, pages, expected }) => {
    expect(offsetPaging.getNextPageParam({ total }, pages)).toBe(expected);
  });
});
