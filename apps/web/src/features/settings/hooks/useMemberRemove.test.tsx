import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { acmeOrganization, mockFetch, renderHookWithProviders } from "@/testing";

import { useMemberRemove } from "./useMemberRemove";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useMemberRemove", () => {
  it("should remove the member from the current organization and refresh the member list", async () => {
    vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch({ "POST /api/auth/organization/remove-member": { member: {} } });
    const { queryClient, result } = renderHookWithProviders(() => useMemberRemove(), {
      organization: acmeOrganization,
    });
    queryClient.setQueryData([{ _id: "authListMembers" }], []);
    await act(() => result.current.mutateAsync("m1"));
    expect((await api.readCalls()).map((call) => call.body)).toEqual([
      { memberIdOrEmail: "m1", organizationId: "o1" },
    ]);
    expect(queryClient.getQueryState([{ _id: "authListMembers" }])?.isInvalidated).toBe(true);
  });
});
