import { describe, expect, it } from "bun:test";

import { renderHookAtRoute } from "@/testing";

import { useOAuthClientId } from "./useOAuthClientId";

describe("useOAuthClientId", () => {
  it.each([
    { path: "/oauth/sign-in", url: "/oauth/sign-in?client_id=cli", expected: "cli" },
    { path: "/oauth/sign-in", url: "/oauth/sign-in", expected: "" },
    { path: "/sign-in", url: "/sign-in?client_id=cli", expected: "" },
  ])("should read $expected on $url", async ({ path, url, expected }) => {
    const { result } = await renderHookAtRoute({ path, url, useHook: () => useOAuthClientId() });
    expect(result.current).toBe(expected);
  });
});
