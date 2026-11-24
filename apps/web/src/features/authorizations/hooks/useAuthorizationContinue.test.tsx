import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useAuthorizationContinue } from "./useAuthorizationContinue";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useAuthorizationContinue", () => {
  it("should activate the chosen organization before continuing the authorization", async () => {
    const api = mockFetch({
      "POST /api/auth/organization/set-active": { id: "o1" },
      "POST /api/auth/oauth2/continue": { redirect: true, url: "https://claude.ai/callback" },
    });
    const { result } = renderHookWithProviders(() => useAuthorizationContinue());
    await act(() => result.current.mutateAsync("o1"));
    expect(await api.readCalls()).toEqual([
      { method: "POST", path: "/api/auth/organization/set-active", body: { organizationId: "o1" } },
      { method: "POST", path: "/api/auth/oauth2/continue", body: { postLogin: true } },
    ]);
  });

  it("should not continue when the organization cannot be activated", async () => {
    vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch();
    const { result } = renderHookWithProviders(() => useAuthorizationContinue());
    await act(() => result.current.mutateAsync("o1").catch(() => null));
    expect((await api.readCalls()).map((call) => call.path)).toEqual([
      "/api/auth/organization/set-active",
    ]);
  });
});
