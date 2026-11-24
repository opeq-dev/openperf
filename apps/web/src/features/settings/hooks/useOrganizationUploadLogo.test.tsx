import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useOrganizationUploadLogo } from "./useOrganizationUploadLogo";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useOrganizationUploadLogo", () => {
  it("should upload the logo and reload the organization list", async () => {
    vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch({ "PUT /api/v1/organizations/logo": {} });
    const organizationList = vi.fn(() => Promise.resolve([]));
    const { queryClient, result } = renderHookWithProviders(() => useOrganizationUploadLogo());
    await queryClient.query({
      queryKey: [{ _id: "getOrganizationList" }],
      queryFn: organizationList,
    });
    await act(() => result.current.mutateAsync(new File(["png"], "logo.png")));
    expect((await api.readCalls()).map((call) => call.method)).toEqual(["PUT"]);
    expect(organizationList).toHaveBeenCalledTimes(2);
  });
});
