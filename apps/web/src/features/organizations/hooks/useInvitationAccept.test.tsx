import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useInvitationAccept } from "./useInvitationAccept";

afterEach(() => {
  vi.restoreAllMocks();
});

const routes = {
  "POST /api/auth/update-user": { status: true },
  "POST /api/auth/organization/accept-invitation": {
    invitation: { organizationId: "o2" },
    member: {},
  },
  "POST /api/auth/organization/set-active": { id: "o2" },
};

describe("useInvitationAccept", () => {
  it.each([
    {
      userName: "Ada",
      expected: [
        "/api/auth/update-user",
        "/api/auth/organization/accept-invitation",
        "/api/auth/organization/set-active",
      ],
    },
    {
      userName: undefined,
      expected: ["/api/auth/organization/accept-invitation", "/api/auth/organization/set-active"],
    },
  ])(
    "should join and open the organization when the user name is $userName",
    async ({ userName, expected }) => {
      const replace = vi.spyOn(window.location, "replace").mockImplementation(() => undefined);
      const api = mockFetch(routes);
      const { result } = renderHookWithProviders(() => useInvitationAccept());
      await act(() => result.current.mutateAsync({ invitationId: "i1", userName }));
      const calls = await api.readCalls();
      expect(calls.map((call) => call.path)).toEqual([...expected]);
      expect(calls.at(-1)?.body).toEqual({ organizationId: "o2" });
      expect(replace).toHaveBeenCalledWith("/");
    },
  );

  it("should not join when the name cannot be saved", async () => {
    vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const replace = vi.spyOn(window.location, "replace").mockImplementation(() => undefined);
    const api = mockFetch();
    const { result } = renderHookWithProviders(() => useInvitationAccept());
    await act(() =>
      result.current.mutateAsync({ invitationId: "i1", userName: "Ada" }).catch(() => null),
    );
    expect((await api.readCalls()).map((call) => call.path)).toEqual(["/api/auth/update-user"]);
    expect(replace).not.toHaveBeenCalled();
  });
});
