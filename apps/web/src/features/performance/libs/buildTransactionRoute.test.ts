import { afterEach, describe, expect, it, vi } from "bun:test";

import { setupI18n } from "@lingui/core";

import { sessionQueryKey } from "@/libs/auth";
import { createQueryClient } from "@/libs/react-query";
import { mockFetch } from "@/testing";

import { buildTransactionRoute } from "./buildTransactionRoute";

const createSignedInClient = () => {
  const queryClient = createQueryClient(setupI18n({ locale: "en", messages: { en: {} } }));
  queryClient.setQueryData(sessionQueryKey, { session: { id: "s1" } });
  return queryClient;
};

const deps = {
  name: "GET /users",
  window: "2026-11-01T00:00:00.000Z..2026-11-02T00:00:00.000Z",
};

const range = "from=2026-11-01T00%3A00%3A00.000Z&to=2026-11-02T00%3A00%3A00.000Z";

const callsQuery = `${range}&transaction=GET%20%2Fusers&transactionOp=http.server&transactionPlatform=server&limit=10`;

const serverTransaction = { platform: "server", transaction: "GET /users", op: "http.server" };

const loadTransaction = (platform: "browser" | "server") =>
  buildTransactionRoute(platform).loader({
    cause: "enter",
    context: { queryClient: createSignedInClient() },
    deps,
  });

afterEach(() => {
  vi.restoreAllMocks();
});

describe("buildTransactionRoute", () => {
  it("should preload the queries and outbound calls of a server transaction", async () => {
    const { readCalls } = mockFetch({
      "GET /api/v1/performance/transaction": serverTransaction,
      "GET /api/v1/performance/queries": [],
      "GET /api/v1/performance/domains": [],
    });

    await loadTransaction("server");

    expect((await readCalls()).map(({ path }) => path)).toEqual([
      `/api/v1/performance/transaction?${range}&name=GET%20%2Fusers&platform=server`,
      `/api/v1/performance/queries?${callsQuery}`,
      `/api/v1/performance/domains?${callsQuery}`,
    ]);
  });

  it("should load only the transaction for a browser page", async () => {
    const { readCalls } = mockFetch({
      "GET /api/v1/performance/transaction": {
        platform: "browser",
        transaction: "/",
        op: "pageload",
      },
    });

    await loadTransaction("browser");

    expect((await readCalls()).map(({ path }) => path)).toEqual([
      `/api/v1/performance/transaction?${range}&name=GET%20%2Fusers&platform=browser`,
    ]);
  });

  it("should open a server transaction when its call lists fail to load", async () => {
    mockFetch({
      "GET /api/v1/performance/transaction": serverTransaction,
      "GET /api/v1/performance/queries": new Response(null, { status: 500 }),
      "GET /api/v1/performance/domains": new Response(null, { status: 500 }),
    });

    expect(await loadTransaction("server")).toHaveProperty("now");
  });
});
