import { afterEach, describe, expect, it, vi } from "bun:test";

import { waitFor } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useIssueIntegrations } from "./useIssueIntegrations";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useIssueIntegrations", () => {
  it("should keep only the issue trackers", async () => {
    mockFetch({
      "GET /api/v1/integrations": [
        { id: "l1", provider: "linear" },
        { id: "s1", provider: "slack" },
        { id: "g1", provider: "github" },
      ],
    });
    const { result } = renderHookWithProviders(() => useIssueIntegrations());
    await waitFor(() => expect(result.current.data?.map((item) => item.id)).toEqual(["l1"]));
  });
});
