import { afterEach, describe, expect, it, vi } from "bun:test";

import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useApiTokenCreate } from "./useApiTokenCreate";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useApiTokenCreate", () => {
  it("should return the new secret and refresh the token list", async () => {
    mockFetch({ "POST /api/v1/api-tokens": { id: "t1", token: "op_secret" } });
    const { queryClient, result } = renderHookWithProviders(() => useApiTokenCreate());
    queryClient.setQueryData([{ _id: "apiTokenFindAll" }], []);
    const created = await act(() => result.current.mutateAsync({ name: "CI", scope: "read" }));
    expect(created.token).toBe("op_secret");
    expect(queryClient.getQueryState([{ _id: "apiTokenFindAll" }])?.isInvalidated).toBe(true);
  });
});
