import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useCodeMappingUpdate } from "./useCodeMappingUpdate";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useCodeMappingUpdate", () => {
  it("should save the mapping, name its repository and refresh the mappings", async () => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch({
      "PATCH /api/v1/code-mappings/c1": { id: "c1", repository: { name: "acme/web" } },
    });
    const { queryClient, result } = renderHookWithProviders(() => useCodeMappingUpdate());
    queryClient.setQueryData([{ _id: "codeMappingFindAll" }], []);
    await act(() => result.current.mutateAsync({ id: "c1", body: { sourceRoot: "packages/" } }));
    expect((await api.readCalls()).map((call) => call.body)).toEqual([{ sourceRoot: "packages/" }]);
    expect(add).toHaveBeenCalledWith(
      expect.objectContaining({ id: "code-mapping-saved:c1", description: "acme/web" }),
    );
    expect(queryClient.getQueryState([{ _id: "codeMappingFindAll" }])?.isInvalidated).toBe(true);
  });
});
