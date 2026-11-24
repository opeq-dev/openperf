import { afterEach, describe, expect, it, vi } from "bun:test";

import { waitFor } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { testOrganization } from "./testing";
import { usePageScope } from "./usePageScope";

const params = {
  from: "2026-11-01T00:00:00.000Z",
  to: "2026-11-02T00:00:00.000Z",
  projectIds: ["p1"],
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("usePageScope", () => {
  it("should offer the projects of the organization", () => {
    mockFetch({ "GET /api/v1/environments": { environments: [], hidden: [] } });
    const { result } = renderHookWithProviders(() => usePageScope(params), {
      organization: testOrganization,
    });
    expect(result.current.sources.projectIds.options).toEqual([
      { value: "p1", label: "Web" },
      { value: "p2", label: "Api" },
    ]);
  });

  it("should offer the environments seen in the scope sorted by name", async () => {
    mockFetch({
      "GET /api/v1/environments": { environments: ["staging", "production", "dev"], hidden: [] },
    });
    const { result } = renderHookWithProviders(() => usePageScope(params), {
      organization: testOrganization,
    });
    expect(result.current.sources.environment).toEqual({ options: [], loading: true });
    await waitFor(() => expect(result.current.sources.environment.loading).toBe(false));
    expect(result.current.sources.environment.options.map((option) => option.value)).toEqual([
      "dev",
      "production",
      "staging",
    ]);
  });
});
