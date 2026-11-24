import { afterEach, describe, expect, it, vi } from "bun:test";

import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useIntegrationConnect } from "./useIntegrationConnect";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useIntegrationConnect", () => {
  it("should return the authorization url of the provider", async () => {
    mockFetch({
      "POST /api/v1/integrations/slack/connect": {
        url: "https://slack.com/oauth/v2/authorize",
        expiresAt: "2026-11-24T00:10:00.000Z",
      },
    });
    const { result } = renderHookWithProviders(() => useIntegrationConnect());
    expect((await act(() => result.current.mutateAsync("slack"))).url).toBe(
      "https://slack.com/oauth/v2/authorize",
    );
  });
});
