import { afterEach, describe, expect, it, vi } from "bun:test";

import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useEnvironmentSetHidden } from "./useEnvironmentSetHidden";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useEnvironmentSetHidden", () => {
  it("should save the hidden environments and refresh the environment list", async () => {
    const api = mockFetch({ "PUT /api/v1/environments/hidden": { values: ["staging"] } });
    const { queryClient, result } = renderHookWithProviders(() => useEnvironmentSetHidden());
    queryClient.setQueryData([{ _id: "environmentList" }], []);
    await act(() => result.current.mutateAsync(["staging"]));
    expect((await api.readCalls()).map((call) => call.body)).toEqual([{ values: ["staging"] }]);
    expect(queryClient.getQueryState([{ _id: "environmentList" }])?.isInvalidated).toBe(true);
  });
});
