import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useCodeMappingCreate } from "./useCodeMappingCreate";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useCodeMappingCreate", () => {
  it("should add the mapping, name its repository and refresh the mappings", async () => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const body = { projectId: "p1", repositoryId: "r1", stackRoot: "app/", sourceRoot: "src/" };
    const api = mockFetch({
      "POST /api/v1/code-mappings": { id: "c1", repository: { name: "acme/web" } },
    });
    const { queryClient, result } = renderHookWithProviders(() => useCodeMappingCreate());
    queryClient.setQueryData([{ _id: "codeMappingFindAll" }], []);
    await act(() => result.current.mutateAsync(body));
    expect((await api.readCalls()).map((call) => call.body)).toEqual([body]);
    expect(add).toHaveBeenCalledWith(expect.objectContaining({ description: "acme/web" }));
    expect(queryClient.getQueryState([{ _id: "codeMappingFindAll" }])?.isInvalidated).toBe(true);
  });
});
