import { afterEach, describe, expect, it, setSystemTime, vi } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { sessionQueryKey } from "@/libs/auth";
import { createTextField } from "@/libs/query-expression";
import { mockFetch } from "@/testing";

import { SCOPE_FIELDS } from "./constants";
import { definePageQuery } from "./definePageQuery";
import { preloadPageQuery } from "./preloadPageQuery";
import { testSession } from "./testing";

const query = definePageQuery({
  fields: [
    ...SCOPE_FIELDS,
    createTextField({ name: "message", label: "Message", placeholder: "" }),
  ],
});

const window = { from: "2026-11-01T00:00:00.000Z", to: "2026-11-02T00:00:00.000Z" };
const now = Date.parse("2026-11-20T12:00:00.000Z");

const createClient = (session: unknown) => {
  const queryClient = new QueryClient();
  queryClient.setQueryData(sessionQueryKey, session);
  return queryClient;
};

afterEach(() => {
  setSystemTime();
  vi.restoreAllMocks();
});

describe("preloadPageQuery", () => {
  it("should load the page and its environments for the search window", async () => {
    setSystemTime(now);
    const api = mockFetch({ "GET /api/v1/environments": { environments: [], hidden: [] } });
    const load = vi.fn<(params: object) => Promise<void>[]>(() => [Promise.resolve()]);
    await expect(
      preloadPageQuery({
        queryClient: createClient(testSession),
        search: query.schema.parse({ ...window, projectIds: ["p1"], message: "timeout" }),
        query,
        load,
      }),
    ).resolves.toEqual({ now });
    expect(load.mock.calls).toEqual([[{ ...window, projectIds: ["p1"], message: "timeout" }]]);
    expect(
      (await api.readCalls()).map((call) =>
        new URL(call.path, "http://api.test").searchParams.getAll("projectIds"),
      ),
    ).toEqual([["p1"]]);
  });

  it("should load nothing for a signed-out visitor", async () => {
    const load = vi.fn<(params: object) => Promise<void>[]>(() => [Promise.resolve()]);
    await expect(
      preloadPageQuery({
        queryClient: createClient(null),
        search: query.schema.parse({}),
        query,
        load,
      }),
    ).resolves.toBeUndefined();
    expect(load).not.toHaveBeenCalled();
  });
});
