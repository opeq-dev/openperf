import { afterEach, describe, expect, it, vi } from "bun:test";

import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useExitOrganization } from "./useExitOrganization";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useExitOrganization", () => {
  it("should activate another organization and open its settings", async () => {
    const replace = vi.spyOn(window.location, "replace").mockImplementation(() => undefined);
    const api = mockFetch({
      "GET /api/auth/organization/list": [
        { id: "o1", slug: "acme" },
        { id: "o2", slug: "beta" },
      ],
      "POST /api/auth/organization/set-active": { id: "o2" },
    });
    const { queryClient, result } = renderHookWithProviders(() => useExitOrganization());
    queryClient.setQueryData([{ _id: "getOrganizationList" }], [{ id: "o1", slug: "acme" }]);
    await act(() => result.current("o1"));
    expect((await api.readCalls()).map((call) => call.body)).toEqual([
      null,
      { organizationId: "o2" },
    ]);
    expect(replace).toHaveBeenCalledWith("/beta/settings/organization/general");
  });

  it("should send the user to onboarding when no organization is left", async () => {
    const replace = vi.spyOn(window.location, "replace").mockImplementation(() => undefined);
    const api = mockFetch({ "GET /api/auth/organization/list": [{ id: "o1", slug: "acme" }] });
    const { result } = renderHookWithProviders(() => useExitOrganization());
    await act(() => result.current("o1"));
    expect((await api.readCalls()).map((call) => call.path)).toEqual([
      "/api/auth/organization/list",
    ]);
    expect(replace).toHaveBeenCalledWith("/onboarding");
  });
});
