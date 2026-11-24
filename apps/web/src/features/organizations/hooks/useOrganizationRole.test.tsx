import { describe, expect, it } from "bun:test";

import { acmeOrganization, renderHookInRouter } from "@/testing";

import { useOrganizationRole } from "./useOrganizationRole";

describe("useOrganizationRole", () => {
  it.each([
    { role: "owner", canManage: true, isOwner: true },
    { role: "admin", canManage: true, isOwner: false },
    { role: "member", canManage: false, isOwner: false },
  ])("should grant the $role what the role allows", async ({ role, canManage, isOwner }) => {
    const { result } = await renderHookInRouter({
      organization: acmeOrganization,
      path: "settings",
      url: "/acme/settings",
      seed: (queryClient) =>
        queryClient.setQueryData([{ _id: "authGetActiveMember", organizationId: "o1" }], { role }),
      useHook: () => useOrganizationRole(),
    });
    expect(result.current).toEqual({ role, canManage, isOwner });
  });
});
