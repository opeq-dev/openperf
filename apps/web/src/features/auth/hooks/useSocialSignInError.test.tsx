import { describe, expect, it } from "bun:test";

import { renderHookAtRoute } from "@/testing";

import { useSocialSignInError } from "./useSocialSignInError";

describe("useSocialSignInError", () => {
  it.each([
    { url: "/sign-in?error=account_not_linked", expected: "account_not_linked" },
    { url: "/sign-in?error=500", expected: "" },
    { url: "/sign-in", expected: "" },
  ])("should read $expected from $url", async ({ url, expected }) => {
    const { result } = await renderHookAtRoute({
      path: "/sign-in",
      url,
      useHook: () => useSocialSignInError(),
    });
    expect(result.current).toBe(expected);
  });
});
