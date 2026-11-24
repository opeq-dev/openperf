import { describe, expect, it } from "bun:test";

import type { IntegrationConnectKind } from "@/libs/api";
import { renderHookInRouter } from "@/testing";

import { useProviderIntegrations } from "./useProviderIntegrations";

const renderIntegrations = (providers: { connect: IntegrationConnectKind; provider: string }[]) =>
  renderHookInRouter({
    path: "settings",
    url: "/acme/settings",
    seed: (queryClient) => {
      queryClient.setQueryData(
        [{ _id: "integrationFindAll" }],
        [
          { id: "s1", provider: "slack" },
          { id: "g1", provider: "github" },
          { id: "s2", provider: "slack" },
        ],
      );
      queryClient.setQueryData([{ _id: "integrationProviders" }], providers);
    },
    useHook: () => useProviderIntegrations("slack"),
  });

describe("useProviderIntegrations", () => {
  it("should list the connections of the provider and how to add one", async () => {
    const { result } = await renderIntegrations([
      { provider: "github", connect: "app-install" },
      { provider: "slack", connect: "oauth" },
    ]);
    expect(result.current?.items.map((item) => item.id)).toEqual(["s1", "s2"]);
    expect(result.current?.connect).toBe("oauth");
  });

  it("should not offer to connect a provider the server does not support", async () => {
    const { result } = await renderIntegrations([]);
    expect(result.current?.connect).toBeNull();
  });
});
