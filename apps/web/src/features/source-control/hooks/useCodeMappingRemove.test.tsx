import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useCodeMappingRemove } from "./useCodeMappingRemove";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useCodeMappingRemove", () => {
  it("should remove the mapping and refresh the mappings", async () => {
    vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch({ "DELETE /api/v1/code-mappings/c1": {} });
    const { queryClient, result } = renderHookWithProviders(() => useCodeMappingRemove());
    queryClient.setQueryData([{ _id: "codeMappingFindAll" }], []);
    await act(() => result.current.mutateAsync("c1"));
    expect((await api.readCalls()).map((call) => call.method)).toEqual(["DELETE"]);
    expect(queryClient.getQueryState([{ _id: "codeMappingFindAll" }])?.isInvalidated).toBe(true);
  });
});
