import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import type { ProjectSummary } from "@/libs/api";
import { mockFetch, renderHookInRouter } from "@/testing";

import { useProjectDelete } from "./useProjectDelete";

afterEach(() => {
  vi.restoreAllMocks();
});

const project: ProjectSummary = {
  id: "p1",
  organizationId: "o1",
  name: "Storefront",
  slug: "storefront",
  type: "js",
  framework: null,
  color: "blue",
  dsn: "https://key@ingest.openperf.dev/p1",
  allowedOrigins: [],
  filteredQueryParams: null,
  inboundFilters: [],
  demo: null,
  createdAt: "2026-11-01T00:00:00.000Z",
  updatedAt: "2026-11-01T00:00:00.000Z",
};

const renderDelete = () =>
  renderHookInRouter({
    path: "settings/organization/projects/$projectId",
    url: "/acme/settings/organization/projects/p1",
    useHook: () => useProjectDelete(),
  });

describe("useProjectDelete", () => {
  it("should delete the project, go back to the project list and drop every cached query", async () => {
    vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch({ "DELETE /api/v1/projects/p1": {} });
    const { queryClient, result, router } = await renderDelete();
    queryClient.setQueryData([{ _id: "errorFindAll" }], []);
    await act(() => result.current?.mutateAsync(project));
    expect((await api.readCalls()).map((call) => call.method)).toEqual(["DELETE"]);
    expect(router.state.location.pathname).toBe("/acme/settings/organization/projects");
    expect(queryClient.getQueryState([{ _id: "errorFindAll" }])?.isInvalidated).toBe(true);
  });

  it("should describe what happens to a demo project differently", async () => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    mockFetch({ "DELETE /api/v1/projects/p1": {} });
    const { result } = await renderDelete();
    await act(() => result.current?.mutateAsync(project));
    await act(() => result.current?.mutateAsync({ ...project, demo: "ready" }));
    const [regular, demo] = add.mock.calls.map(([toast]) => toast.description);
    expect(demo).not.toBe(regular);
  });
});
