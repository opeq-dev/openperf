import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useInvitationReject } from "./useInvitationReject";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useInvitationReject", () => {
  it("should decline the invitation and refresh the invitations", async () => {
    vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch({ "POST /api/auth/organization/reject-invitation": { id: "i1" } });
    const { queryClient, result } = renderHookWithProviders(() => useInvitationReject());
    queryClient.setQueryData([{ _id: "authListUserInvitations" }], []);
    queryClient.setQueryData([{ _id: "authGetInvitation" }], {});
    await act(() => result.current.mutateAsync("i1"));
    expect((await api.readCalls()).map((call) => call.body)).toEqual([{ invitationId: "i1" }]);
    expect(
      ["authListUserInvitations", "authGetInvitation"].map(
        (id) => queryClient.getQueryState([{ _id: id }])?.isInvalidated,
      ),
    ).toEqual([true, true]);
  });
});
