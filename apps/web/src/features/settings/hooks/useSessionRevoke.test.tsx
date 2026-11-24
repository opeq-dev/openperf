import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useSessionRevoke } from "./useSessionRevoke";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useSessionRevoke", () => {
  it("should revoke the session and refresh the session list", async () => {
    vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch({ "POST /api/auth/revoke-session": { status: true } });
    const { queryClient, result } = renderHookWithProviders(() => useSessionRevoke());
    queryClient.setQueryData([{ _id: "authListSessions" }], []);
    await act(() => result.current.mutateAsync("s1"));
    expect((await api.readCalls()).map((call) => call.body)).toEqual([{ token: "s1" }]);
    expect(queryClient.getQueryState([{ _id: "authListSessions" }])?.isInvalidated).toBe(true);
  });
});
