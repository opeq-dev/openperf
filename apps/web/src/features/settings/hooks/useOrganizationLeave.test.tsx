import { afterEach, describe, expect, it, vi } from "bun:test";

import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useOrganizationLeave } from "./useOrganizationLeave";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useOrganizationLeave", () => {
  it("should leave the organization and move to the next one", async () => {
    const replace = vi.spyOn(window.location, "replace").mockImplementation(() => undefined);
    const api = mockFetch({
      "POST /api/auth/organization/leave": { id: "o1" },
      "GET /api/auth/organization/list": [{ id: "o2", slug: "beta" }],
      "POST /api/auth/organization/set-active": { id: "o2" },
    });
    const { result } = renderHookWithProviders(() => useOrganizationLeave());
    await act(() => result.current.mutateAsync("o1"));
    expect((await api.readCalls())[0]).toMatchObject({ body: { organizationId: "o1" } });
    expect(replace).toHaveBeenCalledWith("/beta/settings/organization/general");
  });
});
