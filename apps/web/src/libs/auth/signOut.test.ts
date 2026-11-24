import { afterEach, describe, expect, it, vi } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { signOut } from "./signOut";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("signOut", () => {
  it("should still forget the session and leave when the server sign-out fails", async () => {
    const fetch = vi.spyOn(globalThis, "fetch").mockImplementation(
      Object.assign(() => Promise.reject(new TypeError("Network failure")), {
        preconnect: globalThis.fetch.preconnect,
      }),
    );
    const replace = vi.spyOn(window.location, "replace").mockImplementation(() => undefined);
    const queryClient = new QueryClient();
    const clear = vi.spyOn(queryClient, "clear");

    await signOut(queryClient);

    expect({
      attempted: fetch.mock.calls.length,
      cleared: clear.mock.calls.length,
      replaced: replace.mock.calls,
    }).toEqual({ attempted: 1, cleared: 1, replaced: [["/"]] });
  });
});
