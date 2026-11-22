import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vite-plus/test";

import { matchOperation } from "./matchOperation";

const buildCache = () => {
  const queryClient = new QueryClient();
  [
    [{ _id: "errorFindAll" }],
    [{ _id: "errorFindOne" }, "e1"],
    [{ _id: "traceFindAll" }],
    ["plain"],
    [null],
  ].forEach((queryKey) => queryClient.setQueryData(queryKey, true));

  return queryClient.getQueryCache();
};

describe("matchOperation", () => {
  it("should match queries of the listed operations", () => {
    expect(
      buildCache()
        .findAll(matchOperation("errorFindAll", "errorFindOne"))
        .map((query) => query.queryKey),
    ).toEqual([[{ _id: "errorFindAll" }], [{ _id: "errorFindOne" }, "e1"]]);
  });

  it("should skip other operations and keys without an operation id", () => {
    expect(
      buildCache()
        .findAll(matchOperation("traceFindAll"))
        .map((query) => query.queryKey),
    ).toEqual([[{ _id: "traceFindAll" }]]);
  });
});
