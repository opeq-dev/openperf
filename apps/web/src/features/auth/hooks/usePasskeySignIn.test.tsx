import { afterEach, describe, expect, it, vi } from "bun:test";

import { act } from "@testing-library/react";

import { sessionQueryKey } from "@/libs/auth";
import { mockFetch, renderHookAtRoute, stubWebAuthn } from "@/testing";

import { usePasskeySignIn } from "./usePasskeySignIn";

afterEach(() => {
  vi.restoreAllMocks();
});

const authentication = {
  "GET /api/auth/passkey/generate-authenticate-options": { challenge: "Y2hhbGxlbmdl" },
  "POST /api/auth/passkey/verify-authentication": { session: { id: "s1" } },
};

const renderSignIn = () =>
  renderHookAtRoute({ path: "/sign-in", url: "/sign-in", useHook: () => usePasskeySignIn() });

describe("usePasskeySignIn", () => {
  it("should reload the session and the route data after a successful sign-in", async () => {
    stubWebAuthn();
    mockFetch(authentication);
    const session = vi.fn(() => Promise.resolve({ user: { id: "u1" } }));
    const { queryClient, result, router } = await renderSignIn();
    const invalidate = vi.spyOn(router, "invalidate");
    await queryClient.query({ queryKey: sessionQueryKey, queryFn: session });
    await act(() => result.current?.signIn());
    expect(session).toHaveBeenCalledTimes(2);
    expect(invalidate).toHaveBeenCalled();
    expect(result.current).toMatchObject({ error: "", pending: false });
  });

  it("should stay silent when the person cancels the browser prompt", async () => {
    stubWebAuthn().get.mockRejectedValue(new DOMException("Canceled", "AbortError"));
    const api = mockFetch(authentication);
    const { result } = await renderSignIn();
    await act(() => result.current?.signIn());
    expect(result.current?.error).toBe("");
    expect((await api.readCalls()).map((call) => call.path)).toEqual([
      "/api/auth/passkey/generate-authenticate-options",
    ]);
  });

  it.each([
    { outcome: "show", trigger: "a click", autoFill: false, shown: true },
    { outcome: "hide", trigger: "autofill", autoFill: true, shown: false },
  ])(
    "should $outcome the server error in a sign-in started by $trigger",
    async ({ autoFill, shown }) => {
      mockFetch({
        "GET /api/auth/passkey/generate-authenticate-options": Response.json(
          { code: "INTERNAL_SERVER_ERROR" },
          { status: 500 },
        ),
      });
      const { result } = await renderSignIn();
      await act(() => result.current?.signIn(autoFill));
      expect(Boolean(result.current?.error)).toBe(shown);
    },
  );

  it.each([
    { outcome: "show", trigger: "a click", autoFill: false, shown: true },
    { outcome: "hide", trigger: "autofill", autoFill: true, shown: false },
  ])(
    "should $outcome a network failure in a sign-in started by $trigger",
    async ({ autoFill, shown }) => {
      vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));
      const { result } = await renderSignIn();
      await act(() => result.current?.signIn(autoFill));
      expect(Boolean(result.current?.error)).toBe(shown);
      expect(result.current?.pending).toBe(false);
    },
  );

  it("should clear the error when reset", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));
    const { result } = await renderSignIn();
    await act(() => result.current?.signIn());
    act(() => result.current?.reset());
    expect(result.current?.error).toBe("");
  });
});
