import { describe, expect, it } from "bun:test";

import { act, waitFor } from "@testing-library/react";

import { renderHookInRouter } from "@/testing";

import { SCOPE_FIELDS } from "./constants";
import { definePageQuery } from "./definePageQuery";
import { usePageSorting } from "./usePageSorting";
import { withSorting } from "./withSorting";

const query = withSorting(definePageQuery({ fields: SCOPE_FIELDS }), {
  values: ["lastSeen", "count"],
  defaultSort: "lastSeen",
});

const renderSorting = (search: string) =>
  renderHookInRouter({
    path: "errors",
    url: `/acme/errors${search}`,
    useHook: () => usePageSorting(query),
  });

describe("usePageSorting", () => {
  it.each([
    {
      name: "read the sorting from the url",
      search: '?sort="count"&order="asc"',
      expected: { sort: "count", order: "asc" },
    },
    {
      name: "fall back to the default sorting for unknown values",
      search: '?sort="name"&order="up"',
      expected: { sort: "lastSeen", order: "desc" },
    },
  ])("should $name", async ({ search, expected }) => {
    const { result } = await renderSorting(search);
    expect(result.current).toMatchObject({
      ...expected,
      state: [{ id: expected.sort, desc: expected.order === "desc" }],
    });
  });

  it.each([
    {
      name: "flip the order of the sorted column",
      search: '?sort="count"&order="desc"',
      expected: { sort: "count", order: "asc" },
    },
    {
      name: "sort another column descending first",
      search: '?sort="lastSeen"&order="asc"',
      expected: { sort: "count", order: "desc" },
    },
  ])("should $name on toggle", async ({ search, expected }) => {
    const { result, router } = await renderSorting(search);
    act(() => result.current?.toggle("count"));
    await waitFor(() => expect(router.state.location.search).toEqual(expected));
  });

  it("should restore the default sorting when the table clears it", async () => {
    const { result, router } = await renderSorting('?sort="count"&order="asc"&range="1h"');
    act(() => result.current?.onChange([]));
    await waitFor(() =>
      expect(router.state.location.search).toEqual({
        sort: "lastSeen",
        order: "desc",
        range: "1h",
      }),
    );
  });
});
