import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useUserRemoveAvatar } from "./useUserRemoveAvatar";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useUserRemoveAvatar", () => {
  it("should remove the avatar and reload the session", async () => {
    vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch({
      "DELETE /api/v1/users/me/avatar": {},
      "GET /api/auth/get-session": { user: { image: null } },
    });
    const { result } = renderHookWithProviders(() => useUserRemoveAvatar());
    await act(() => result.current.mutateAsync());
    expect((await api.readCalls()).map((call) => `${call.method} ${call.path}`)).toEqual([
      "DELETE /api/v1/users/me/avatar",
      "GET /api/auth/get-session",
    ]);
  });

  it("should succeed when the session cannot be reloaded", async () => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    mockFetch({ "DELETE /api/v1/users/me/avatar": {} });
    const { result } = renderHookWithProviders(() => useUserRemoveAvatar());
    await act(() => result.current.mutateAsync());
    expect(add).toHaveBeenCalledWith(expect.objectContaining({ id: "profile-saved" }));
  });
});
