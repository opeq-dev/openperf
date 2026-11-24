import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders, stubWebAuthn } from "@/testing";

import { usePasskeyAdd } from "./usePasskeyAdd";

afterEach(() => {
  vi.restoreAllMocks();
  Reflect.deleteProperty(navigator, "userAgent");
});

const stubUserAgent = (userAgent: string) => {
  Object.defineProperty(navigator, "userAgent", { configurable: true, value: userAgent });
};

const registration = {
  "GET /api/auth/passkey/generate-register-options": {
    challenge: "Y2hhbGxlbmdl",
    user: { id: "dXNlcg", name: "ada" },
  },
  "POST /api/auth/passkey/verify-registration": { id: "pk1" },
};

describe("usePasskeyAdd", () => {
  it("should name the passkey after the browser and refresh the passkey list", async () => {
    stubUserAgent("Mozilla/5.0 (X11; Linux x86_64; rv:131.0) Gecko/20100101 Firefox/131.0");
    stubWebAuthn();
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch(registration);
    const { queryClient, result } = renderHookWithProviders(() => usePasskeyAdd());
    queryClient.setQueryData([{ _id: "authListPasskeys" }], []);
    await act(() => result.current.mutateAsync());
    expect((await api.readCalls()).map((call) => call.path)).toEqual([
      "/api/auth/passkey/generate-register-options?name=Firefox%20%C2%B7%20Linux",
      "/api/auth/passkey/verify-registration",
    ]);
    expect(queryClient.getQueryState([{ _id: "authListPasskeys" }])?.isInvalidated).toBe(true);
    expect(add).toHaveBeenCalledTimes(1);
  });

  it("should leave the passkey unnamed when the browser is unknown", async () => {
    stubUserAgent("curl/8.7.1");
    stubWebAuthn();
    vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch(registration);
    const { result } = renderHookWithProviders(() => usePasskeyAdd());
    await act(() => result.current.mutateAsync());
    expect((await api.readCalls())[0]?.path).toBe("/api/auth/passkey/generate-register-options");
  });

  it("should stay silent when the person cancels the browser prompt", async () => {
    stubWebAuthn().create.mockRejectedValue(new DOMException("Canceled", "AbortError"));
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    mockFetch(registration);
    const { result } = renderHookWithProviders(() => usePasskeyAdd());
    expect(await act(() => result.current.mutateAsync())).toBeNull();
    expect(add).not.toHaveBeenCalled();
  });

  it("should show an error when the server refuses the registration", async () => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    mockFetch({
      "GET /api/auth/passkey/generate-register-options": Response.json(
        { code: "SESSION_EXPIRED" },
        { status: 401 },
      ),
    });
    const { result } = renderHookWithProviders(() => usePasskeyAdd());
    await act(() => result.current.mutateAsync().catch(() => null));
    expect(add).toHaveBeenCalledWith(expect.objectContaining({ type: "danger" }));
  });
});
