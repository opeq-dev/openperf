import { afterEach, describe, expect, it, vi } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { mockFetch } from "@/testing";

import { preloadErrorOccurrence } from "./preloadErrorOccurrence";

const preload = (queryClient = new QueryClient()) =>
  preloadErrorOccurrence({
    queryClient,
    errorId: "e1",
    eventId: "ev1",
    from: "2026-11-01T00:00:00.000Z",
    to: "2026-11-02T00:00:00.000Z",
  });

const readPaths = async (readCalls: ReturnType<typeof mockFetch>["readCalls"]) =>
  (await readCalls()).map(({ path }) => path.split("?")[0]);

afterEach(() => {
  vi.restoreAllMocks();
});

describe("preloadErrorOccurrence", () => {
  it("should preload the trace of the occurrence", async () => {
    const queryClient = new QueryClient();
    const { readCalls } = mockFetch({
      "GET /api/v1/errors/e1/occurrence": { occurrence: { id: "ev1", traceId: "t1" } },
      "GET /api/v1/traces/t1": { traceId: "t1" },
    });

    await preload(queryClient);

    expect(await readPaths(readCalls)).toEqual([
      "/api/v1/errors/e1/occurrence",
      "/api/v1/traces/t1",
    ]);
    expect(queryClient.getQueryCache().getAll()).toHaveLength(2);
  });

  it("should skip the trace of an occurrence without one", async () => {
    const { readCalls } = mockFetch({
      "GET /api/v1/errors/e1/occurrence": { occurrence: { id: "ev1", traceId: null } },
    });

    await preload();

    expect(await readPaths(readCalls)).toEqual(["/api/v1/errors/e1/occurrence"]);
  });

  it.each([
    {
      name: "occurrence",
      routes: { "GET /api/v1/errors/e1/occurrence": new Response(null, { status: 500 }) },
    },
    {
      name: "trace",
      routes: {
        "GET /api/v1/errors/e1/occurrence": { occurrence: { id: "ev1", traceId: "t1" } },
        "GET /api/v1/traces/t1": new Response(null, { status: 500 }),
      },
    },
  ])("should let the page open when the $name fails to load", async ({ routes }) => {
    mockFetch(routes);

    expect(await preload()).toBeUndefined();
  });
});
