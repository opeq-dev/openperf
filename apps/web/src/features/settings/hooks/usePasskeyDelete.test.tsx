import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { usePasskeyDelete } from "./usePasskeyDelete";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("usePasskeyDelete", () => {
  it("should delete the passkey and refresh the passkey list", async () => {
    vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch({ "POST /api/auth/passkey/delete-passkey": { status: true } });
    const { queryClient, result } = renderHookWithProviders(() => usePasskeyDelete());
    queryClient.setQueryData([{ _id: "authListPasskeys" }], []);
    await act(() => result.current.mutateAsync("pk1"));
    expect((await api.readCalls()).map((call) => call.body)).toEqual([{ id: "pk1" }]);
    expect(queryClient.getQueryState([{ _id: "authListPasskeys" }])?.isInvalidated).toBe(true);
  });
});
