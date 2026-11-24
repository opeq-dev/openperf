import { describe, expect, it } from "bun:test";

import { act } from "@testing-library/react";

import { renderHookAtRoute } from "@/testing";

import { useSignInNavigate } from "./useSignInNavigate";

describe("useSignInNavigate", () => {
  it.each([
    { url: "/sign-in?next=%2Ferrors", step: "code" as const, expected: "/sign-in/code" },
    { url: "/sign-in/code?next=%2Ferrors", step: "methods" as const, expected: "/sign-in" },
    {
      url: "/oauth/sign-in?client_id=cli",
      step: "email" as const,
      expected: "/oauth/sign-in/email",
    },
  ])("should open the $step step from $url", async ({ url, step, expected }) => {
    const { result, router } = await renderHookAtRoute({
      path: "$",
      url,
      useHook: () => useSignInNavigate(),
    });
    await act(() => result.current?.(step, "ada@acme.dev"));
    expect(router.state.location.pathname).toBe(expected);
    expect(router.state.location.searchStr).toBe(new URL(url, "http://app").search);
    expect(router.state.location.state.email).toBe("ada@acme.dev");
  });
});
