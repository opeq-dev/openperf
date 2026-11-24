import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useProjectUpdate } from "./useProjectUpdate";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useProjectUpdate", () => {
  it("should save the project, confirm it by name and refresh the project list", async () => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch({ "PATCH /api/v1/projects/p1": { id: "p1", name: "Storefront" } });
    const { queryClient, result } = renderHookWithProviders(() => useProjectUpdate("p1"));
    queryClient.setQueryData([{ _id: "projectFindAll" }], []);
    await act(() => result.current.mutateAsync({ name: "Storefront" }));
    expect((await api.readCalls()).map((call) => call.body)).toEqual([{ name: "Storefront" }]);
    expect(add).toHaveBeenCalledWith(
      expect.objectContaining({ id: "project-saved:p1", description: "Storefront" }),
    );
    expect(queryClient.getQueryState([{ _id: "projectFindAll" }])?.isInvalidated).toBe(true);
  });

  it.each([
    { errors: "toast" as const, toasts: 1 },
    { errors: "inline" as const, toasts: 0 },
  ])("should show $toasts error toasts when errors are shown as $errors", async (row) => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    mockFetch();
    const { result } = renderHookWithProviders(() => useProjectUpdate("p1", row.errors));
    await act(() => result.current.mutateAsync({ name: "Storefront" }).catch(() => null));
    expect(add).toHaveBeenCalledTimes(row.toasts);
  });
});
