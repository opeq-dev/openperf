import { describe, expect, it, vi } from "bun:test";

import { getInfiniteRows } from "./getInfiniteRows";

const buildQuery = (params: { hasNextPage: boolean; isFetching: boolean }) => ({
  ...params,
  data: { pages: [{ data: ["a", "b"], total: 5 }, { data: ["c"] }] },
  fetchNextPage: vi.fn(() => Promise.resolve()),
});

describe("getInfiniteRows", () => {
  it("should join the loaded pages and take the total from the first one", () => {
    expect(getInfiniteRows(buildQuery({ hasNextPage: true, isFetching: false }))).toMatchObject({
      rows: ["a", "b", "c"],
      total: 5,
    });
  });

  it("should return no rows before the first page arrives", () => {
    expect(
      getInfiniteRows({
        data: undefined,
        hasNextPage: false,
        isFetching: true,
        fetchNextPage: () => Promise.resolve(),
      }),
    ).toMatchObject({ rows: [], total: 0 });
  });

  it.each([
    {
      name: "fetch the next page when one is available",
      hasNextPage: true,
      isFetching: false,
      calls: 1,
    },
    { name: "not fetch while a page is loading", hasNextPage: true, isFetching: true, calls: 0 },
    { name: "not fetch past the last page", hasNextPage: false, isFetching: false, calls: 0 },
  ])("should $name", ({ hasNextPage, isFetching, calls }) => {
    const query = buildQuery({ hasNextPage, isFetching });
    getInfiniteRows(query).loadMore();
    expect(query.fetchNextPage).toHaveBeenCalledTimes(calls);
  });
});
