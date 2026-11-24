import { afterEach, describe, expect, it, vi } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { sessionQueryKey } from "@/libs/auth";
import { mockFetch } from "@/testing";

import { SCOPE_FIELDS } from "./constants";
import { definePageQuery } from "./definePageQuery";
import { pageQueryRoute } from "./pageQueryRoute";
import { testSession } from "./testing";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("pageQueryRoute", () => {
  it("should preload the page with the query client of the router context", async () => {
    mockFetch({ "GET /api/v1/environments": { environments: [], hidden: [] } });
    const queryClient = new QueryClient();
    queryClient.setQueryData(sessionQueryKey, testSession);
    const load = vi.fn((_client: QueryClient) => [Promise.resolve()]);
    const query = definePageQuery({ fields: SCOPE_FIELDS });
    const route = pageQueryRoute({ query, load });
    await route.loader({
      context: { queryClient },
      deps: route.loaderDeps({ search: query.schema.parse({ range: "1h" }) }),
    });
    expect(load.mock.calls.map(([client]) => client)).toEqual([queryClient]);
  });
});
