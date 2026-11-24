import { afterEach, describe, expect, it, vi } from "bun:test";

import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useIssueUpdateSettings } from "./useIssueUpdateSettings";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useIssueUpdateSettings", () => {
  it("should save the default team and refresh the integrations", async () => {
    const api = mockFetch({ "PATCH /api/v1/integrations/l1/settings": { id: "l1" } });
    const { queryClient, result } = renderHookWithProviders(() => useIssueUpdateSettings("l1"));
    queryClient.setQueryData([{ _id: "integrationFindAll" }], []);
    await act(() => result.current.mutateAsync({ defaultTeamId: "t1" }));
    expect((await api.readCalls()).map((call) => call.body)).toEqual([{ defaultTeamId: "t1" }]);
    expect(queryClient.getQueryState([{ _id: "integrationFindAll" }])?.isInvalidated).toBe(true);
  });
});
