import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vite-plus/test";

import { preloadOrganizationQueries } from "./preloadOrganizationQueries";

describe("preloadOrganizationQueries", () => {
  it("should skip loading when there is no active organization", async () => {
    const load = vi.fn<() => Promise<unknown>[]>(() => []);
    await preloadOrganizationQueries({
      context: { queryClient: new QueryClient(), activeOrganizationId: null },
      load,
    });
    expect(load).not.toHaveBeenCalled();
  });

  it("should wait for every query when an organization is active", async () => {
    const queryClient = new QueryClient();
    await preloadOrganizationQueries({
      context: { queryClient, activeOrganizationId: "org" },
      load: (client) => [client.query({ queryKey: ["a"], queryFn: () => "loaded" })],
    });
    expect(queryClient.getQueryData(["a"])).toBe("loaded");
  });
});
