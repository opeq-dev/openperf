import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { integrationRepositoriesQueryKey } from "@/libs/api";
import { mockFetch, renderHookWithProviders } from "@/testing";

import { useIntegrationSyncRepositories } from "./useIntegrationSyncRepositories";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useIntegrationSyncRepositories", () => {
  it("should replace the cached repositories with the synced ones", async () => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const repositories = [{ id: "r1" }, { id: "r2" }];
    mockFetch({ "POST /api/v1/integrations/g1/repositories/sync": repositories });
    const { queryClient, result } = renderHookWithProviders(() =>
      useIntegrationSyncRepositories("g1"),
    );
    await act(() => result.current.mutateAsync());
    expect(
      queryClient.getQueryData(integrationRepositoriesQueryKey({ path: { id: "g1" } })),
    ).toEqual(repositories);
    expect(add).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "sync-repositories:g1",
        description: expect.stringContaining("2"),
      }),
    );
  });
});
