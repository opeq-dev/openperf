import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { acmeOrganization, mockFetch, renderHookWithProviders } from "@/testing";

import { useMemberInvite } from "./useMemberInvite";

afterEach(() => {
  vi.restoreAllMocks();
});

const renderInvite = () => {
  const rendered = renderHookWithProviders(() => useMemberInvite(), {
    organization: acmeOrganization,
  });
  rendered.queryClient.setQueryData([{ _id: "authListInvitations" }], []);
  return rendered;
};

describe("useMemberInvite", () => {
  it("should invite into the current organization and refresh the invitation list", async () => {
    vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch({
      "POST /api/auth/organization/invite-member": { id: "i1", email: "ada@acme.dev" },
    });
    const { queryClient, result } = renderInvite();
    await act(() => result.current.mutateAsync({ email: "ada@acme.dev", role: "member" }));
    expect((await api.readCalls()).map((call) => call.body)).toEqual([
      { email: "ada@acme.dev", role: "member", organizationId: "o1" },
    ]);
    expect(queryClient.getQueryState([{ _id: "authListInvitations" }])?.isInvalidated).toBe(true);
  });

  it("should announce a resent invitation differently from a new one", async () => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    mockFetch({ "POST /api/auth/organization/invite-member": { id: "i1", email: "ada@acme.dev" } });
    const { result } = renderInvite();
    await act(() => result.current.mutateAsync({ email: "ada@acme.dev", role: "member" }));
    await act(() =>
      result.current.mutateAsync({ email: "ada@acme.dev", role: "member", resend: true }),
    );
    const [created, resent] = add.mock.calls.map(([toast]) => toast);
    expect(created).toMatchObject({ id: "invitation:ada@acme.dev", description: "ada@acme.dev" });
    expect(resent?.id).toBe("invitation:ada@acme.dev");
    expect(resent?.title).not.toBe(created?.title);
  });
});
