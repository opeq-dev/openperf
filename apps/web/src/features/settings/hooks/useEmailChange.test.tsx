import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { sessionQueryKey } from "@/libs/auth";
import { mockFetch, renderHookWithProviders } from "@/testing";

import { useEmailChange } from "./useEmailChange";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useEmailChange", () => {
  it("should confirm the code and reload the session", async () => {
    vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch({ "POST /api/auth/email-otp/change-email": { status: true } });
    const session = vi.fn(() => Promise.resolve({ user: { email: "new@acme.dev" } }));
    const { queryClient, result } = renderHookWithProviders(() => useEmailChange());
    await queryClient.query({ queryKey: sessionQueryKey, queryFn: session });
    await act(() => result.current.mutateAsync({ newEmail: "new@acme.dev", otp: "123456" }));
    expect((await api.readCalls()).map((call) => call.body)).toEqual([
      { newEmail: "new@acme.dev", otp: "123456" },
    ]);
    expect(session).toHaveBeenCalledTimes(2);
  });
});
