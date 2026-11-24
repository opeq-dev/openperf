import { afterEach, describe, expect, it, vi } from "bun:test";

import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useAuthorizationConsent } from "./useAuthorizationConsent";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useAuthorizationConsent", () => {
  it("should send the answer and return where to go next", async () => {
    const api = mockFetch({
      "POST /api/auth/oauth2/consent": { redirect: true, url: "https://claude.ai/callback" },
    });
    const { result } = renderHookWithProviders(() => useAuthorizationConsent());
    expect(await act(() => result.current.mutateAsync(false))).toMatchObject({
      url: "https://claude.ai/callback",
    });
    expect((await api.readCalls()).map((call) => call.body)).toEqual([{ accept: false }]);
  });
});
