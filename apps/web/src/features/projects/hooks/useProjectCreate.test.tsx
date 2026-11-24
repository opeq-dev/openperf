import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useProjectCreate } from "./useProjectCreate";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useProjectCreate", () => {
  it("should create the project, confirm it by name and refresh the project list", async () => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const body = { name: "Storefront", type: "js" as const, framework: "nextjs" as const };
    const api = mockFetch({ "POST /api/v1/projects": { id: "p1", ...body } });
    const { queryClient, result } = renderHookWithProviders(() => useProjectCreate());
    queryClient.setQueryData([{ _id: "projectFindAll" }], []);
    await act(() => result.current.mutateAsync(body));
    expect((await api.readCalls()).map((call) => call.body)).toEqual([body]);
    expect(add).toHaveBeenCalledWith(expect.objectContaining({ description: "Storefront" }));
    expect(queryClient.getQueryState([{ _id: "projectFindAll" }])?.isInvalidated).toBe(true);
  });
});
