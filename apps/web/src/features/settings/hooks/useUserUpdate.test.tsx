import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { sessionQueryKey } from "@/libs/auth";
import { mockFetch, renderHookWithProviders } from "@/testing";

import { useUserUpdate } from "./useUserUpdate";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useUserUpdate", () => {
  it("should save the name and reload the session", async () => {
    vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch({ "POST /api/auth/update-user": { status: true } });
    const session = vi.fn(() => Promise.resolve({ user: { name: "Ada" } }));
    const { queryClient, result } = renderHookWithProviders(() => useUserUpdate());
    await queryClient.query({ queryKey: sessionQueryKey, queryFn: session });
    await act(() => result.current.mutateAsync({ name: "Ada" }));
    expect((await api.readCalls()).map((call) => call.body)).toEqual([{ name: "Ada" }]);
    expect(session).toHaveBeenCalledTimes(2);
  });
});
