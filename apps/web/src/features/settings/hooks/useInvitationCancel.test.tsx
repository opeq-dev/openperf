import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useInvitationCancel } from "./useInvitationCancel";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useInvitationCancel", () => {
  it("should cancel the invitation and refresh the invitation list", async () => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch({ "POST /api/auth/organization/cancel-invitation": { id: "i1" } });
    const { queryClient, result } = renderHookWithProviders(() => useInvitationCancel());
    queryClient.setQueryData([{ _id: "authListInvitations" }], []);
    await act(() => result.current.mutateAsync("i1"));
    expect((await api.readCalls()).map((call) => call.body)).toEqual([{ invitationId: "i1" }]);
    expect(queryClient.getQueryState([{ _id: "authListInvitations" }])?.isInvalidated).toBe(true);
    expect(add).toHaveBeenCalledTimes(1);
  });
});
