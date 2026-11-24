import { afterEach, describe, expect, it, vi } from "bun:test";

import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useMcpSettingsUpdate } from "./useMcpSettingsUpdate";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useMcpSettingsUpdate", () => {
  it("should save the settings and refresh them", async () => {
    const api = mockFetch({ "PATCH /api/v1/mcp-settings": { enabled: false } });
    const { queryClient, result } = renderHookWithProviders(() => useMcpSettingsUpdate());
    queryClient.setQueryData([{ _id: "mcpSettingsFind" }], {});
    await act(() => result.current.mutateAsync({ enabled: false }));
    expect((await api.readCalls()).map((call) => call.body)).toEqual([{ enabled: false }]);
    expect(queryClient.getQueryState([{ _id: "mcpSettingsFind" }])?.isInvalidated).toBe(true);
  });
});
