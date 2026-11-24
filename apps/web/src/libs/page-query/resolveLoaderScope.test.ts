import { afterEach, describe, expect, it, setSystemTime, vi } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { sessionQueryKey } from "@/libs/auth";

import { resolveLoaderScope } from "./resolveLoaderScope";
import { testSession } from "./testing";

const now = Date.parse("2026-11-20T12:34:56.000Z");

const createSignedInClient = (session: unknown = testSession) => {
  const queryClient = new QueryClient();
  queryClient.setQueryData(sessionQueryKey, session);
  return queryClient;
};

afterEach(() => {
  setSystemTime();
  vi.restoreAllMocks();
});

describe("resolveLoaderScope", () => {
  it("should resolve the custom window of the search", async () => {
    setSystemTime(now);
    await expect(
      resolveLoaderScope({
        queryClient: createSignedInClient(),
        search: { from: "2026-11-01T00:00:00.000Z", to: "2026-11-02T00:00:00.000Z" },
      }),
    ).resolves.toEqual({ from: "2026-11-01T00:00:00.000Z", to: "2026-11-02T00:00:00.000Z", now });
  });

  it("should cover the last seven days without a window in the search", async () => {
    setSystemTime(now);
    const scope = await resolveLoaderScope({ queryClient: createSignedInClient(), search: {} });
    expect(scope && Date.parse(scope.to) - Date.parse(scope.from)).toBe(7 * 24 * 60 * 60 * 1000);
  });

  it("should resolve nothing for a signed-out visitor", async () => {
    await expect(
      resolveLoaderScope({ queryClient: createSignedInClient(null), search: {} }),
    ).resolves.toBeNull();
  });

  it("should resolve nothing when the session cannot be loaded", async () => {
    const queryClient = new QueryClient();
    vi.spyOn(queryClient, "query").mockRejectedValue(new Error("offline"));
    await expect(resolveLoaderScope({ queryClient, search: {} })).resolves.toBeNull();
  });
});
