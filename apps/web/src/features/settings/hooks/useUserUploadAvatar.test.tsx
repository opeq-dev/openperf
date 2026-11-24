import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useUserUploadAvatar } from "./useUserUploadAvatar";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useUserUploadAvatar", () => {
  it("should upload the avatar and reload the session", async () => {
    vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch({
      "PUT /api/v1/users/me/avatar": {},
      "GET /api/auth/get-session": { user: { image: "https://cdn.acme.dev/a.png" } },
    });
    const { result } = renderHookWithProviders(() => useUserUploadAvatar());
    await act(() => result.current.mutateAsync(new File(["png"], "avatar.png")));
    expect((await api.readCalls()).map((call) => `${call.method} ${call.path}`)).toEqual([
      "PUT /api/v1/users/me/avatar",
      "GET /api/auth/get-session",
    ]);
  });

  it("should succeed when the session cannot be reloaded", async () => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    mockFetch({ "PUT /api/v1/users/me/avatar": {} });
    const { result } = renderHookWithProviders(() => useUserUploadAvatar());
    await act(() => result.current.mutateAsync(new File(["png"], "avatar.png")));
    expect(add).toHaveBeenCalledWith(expect.objectContaining({ id: "profile-saved" }));
  });
});
