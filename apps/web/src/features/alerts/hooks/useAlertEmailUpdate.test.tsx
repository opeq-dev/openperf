import { afterEach, describe, expect, it, vi } from "bun:test";

import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useAlertEmailUpdate } from "./useAlertEmailUpdate";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useAlertEmailUpdate", () => {
  it("should save the alert email setting on the user", async () => {
    const { readCalls } = mockFetch({ "POST /api/auth/update-user": { status: true } });
    const { result } = renderHookWithProviders(() => useAlertEmailUpdate());

    await act(() => result.current.mutateAsync(false));

    expect(await readCalls()).toEqual([
      { method: "POST", path: "/api/auth/update-user", body: { alertEmailEnabled: false } },
    ]);
  });
});
