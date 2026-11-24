import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useOrganizationRemoveLogo } from "./useOrganizationRemoveLogo";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useOrganizationRemoveLogo", () => {
  it("should remove the logo and reload the organization list", async () => {
    vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch({ "DELETE /api/v1/organizations/logo": {} });
    const organizationList = vi.fn(() => Promise.resolve([]));
    const { queryClient, result } = renderHookWithProviders(() => useOrganizationRemoveLogo());
    await queryClient.query({
      queryKey: [{ _id: "getOrganizationList" }],
      queryFn: organizationList,
    });
    await act(() => result.current.mutateAsync());
    expect((await api.readCalls()).map((call) => call.method)).toEqual(["DELETE"]);
    expect(organizationList).toHaveBeenCalledTimes(2);
  });
});
