import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useSessionRevokeOthers } from "./useSessionRevokeOthers";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useSessionRevokeOthers", () => {
  it("should sign out the other sessions and refresh the session list", async () => {
    vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch({ "POST /api/auth/revoke-other-sessions": { status: true } });
    const { queryClient, result } = renderHookWithProviders(() => useSessionRevokeOthers());
    queryClient.setQueryData([{ _id: "authListSessions" }], []);
    await act(() => result.current.mutateAsync());
    expect((await api.readCalls()).map((call) => call.path)).toEqual([
      "/api/auth/revoke-other-sessions",
    ]);
    expect(queryClient.getQueryState([{ _id: "authListSessions" }])?.isInvalidated).toBe(true);
  });
});
