import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { releaseFindAllQueryKey, releaseFindOneQueryKey } from "@/libs/api";
import { mockFetch, renderHookWithProviders } from "@/testing";

import { useReleaseDelete } from "./useReleaseDelete";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useReleaseDelete", () => {
  it("should forget the deleted release and refresh the release list", async () => {
    mockFetch({ "DELETE /api/v1/releases/rel1": { id: "rel1" } });
    const add = vi.spyOn(toastManager, "add");
    const { queryClient, result } = renderHookWithProviders(() => useReleaseDelete());
    const detailKey = releaseFindOneQueryKey({ path: { id: "rel1" } });
    const listKey = releaseFindAllQueryKey({
      query: { from: "2026-11-01T00:00:00.000Z", to: "2026-11-02T00:00:00.000Z" },
    });
    queryClient.setQueryData(detailKey, null);
    queryClient.setQueryData(listKey, null);

    await act(() => result.current.mutateAsync("rel1"));

    expect(queryClient.getQueryState(detailKey)).toBeUndefined();
    expect(queryClient.getQueryState(listKey)?.isInvalidated).toBe(true);
    expect(add.mock.lastCall?.[0].title).toBe("Release deleted");
  });
});
