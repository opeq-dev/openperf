import { afterEach, describe, expect, it, vi } from "bun:test";

import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useDemoProjectCreate } from "./useDemoProjectCreate";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useDemoProjectCreate", () => {
  it("should create the demo projects and reload the project list", async () => {
    const api = mockFetch({ "POST /api/v1/projects/demo": [{ id: "p1" }] });
    const projects = vi.fn(() => Promise.resolve([]));
    const { queryClient, result } = renderHookWithProviders(() => useDemoProjectCreate());
    await queryClient.query({ queryKey: [{ _id: "projectFindAll" }], queryFn: projects });
    await act(() => result.current.mutateAsync());
    expect((await api.readCalls()).map((call) => call.path)).toEqual(["/api/v1/projects/demo"]);
    expect(projects).toHaveBeenCalledTimes(2);
  });
});
