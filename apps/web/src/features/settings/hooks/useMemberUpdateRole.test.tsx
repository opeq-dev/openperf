import { afterEach, describe, expect, it, vi } from "bun:test";

import { act } from "@testing-library/react";

import { acmeOrganization, mockFetch, renderHookWithProviders } from "@/testing";

import { useMemberUpdateRole } from "./useMemberUpdateRole";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useMemberUpdateRole", () => {
  it("should change the role and refresh the members and the active member", async () => {
    const api = mockFetch({ "POST /api/auth/organization/update-member-role": { id: "m1" } });
    const { queryClient, result } = renderHookWithProviders(() => useMemberUpdateRole(), {
      organization: acmeOrganization,
    });
    queryClient.setQueryData([{ _id: "authListMembers" }], []);
    queryClient.setQueryData([{ _id: "authGetActiveMember" }], {});
    await act(() => result.current.mutateAsync({ memberId: "m1", role: "admin" }));
    expect((await api.readCalls()).map((call) => call.body)).toEqual([
      { memberId: "m1", role: "admin", organizationId: "o1" },
    ]);
    expect(
      ["authListMembers", "authGetActiveMember"].map(
        (id) => queryClient.getQueryState([{ _id: id }])?.isInvalidated,
      ),
    ).toEqual([true, true]);
  });
});
