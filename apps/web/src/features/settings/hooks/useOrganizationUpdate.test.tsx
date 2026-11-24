import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { acmeOrganization, mockFetch, renderHookInRouter } from "@/testing";

import { useOrganizationUpdate } from "./useOrganizationUpdate";

afterEach(() => {
  vi.restoreAllMocks();
});

const renderUpdate = () =>
  renderHookInRouter({
    organization: acmeOrganization,
    path: "traces/$traceId",
    url: "/acme/traces/t1?range=7d",
    useHook: () => useOrganizationUpdate(),
  });

describe("useOrganizationUpdate", () => {
  it("should move to the new slug when the slug changes", async () => {
    vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch({
      "POST /api/auth/organization/update": { ...acmeOrganization.organization, slug: "beta" },
    });
    const { result, router } = await renderUpdate();
    await act(() => result.current?.mutateAsync({ slug: "beta" }));
    expect(router.state.location.href).toBe("/beta/traces/t1?range=7d");
    expect(await api.readCalls()).toEqual([
      {
        method: "POST",
        path: "/api/auth/organization/update",
        body: { organizationId: "o1", data: { slug: "beta" } },
      },
    ]);
  });

  it("should stay on the page and refresh the organization list when the slug is unchanged", async () => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    mockFetch({ "POST /api/auth/organization/update": acmeOrganization.organization });
    const organizationList = vi.fn(() => Promise.resolve([acmeOrganization.organization]));
    const { queryClient, result, router } = await renderUpdate();
    await queryClient.query({
      queryKey: [{ _id: "getOrganizationList" }],
      queryFn: organizationList,
    });
    await act(() => result.current?.mutateAsync({ name: "Acme Inc" }));
    expect(router.state.location.href).toBe("/acme/traces/t1?range=7d");
    expect(organizationList).toHaveBeenCalledTimes(2);
    expect(add).toHaveBeenCalledWith(expect.objectContaining({ id: "organization-saved" }));
  });
});
