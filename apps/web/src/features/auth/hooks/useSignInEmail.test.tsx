import { describe, expect, it } from "bun:test";

import { act } from "@testing-library/react";

import { renderHookAtRoute } from "@/testing";

import { useSignInEmail } from "./useSignInEmail";

const renderEmail = (url: string) =>
  renderHookAtRoute({ path: "/sign-in/code", url, useHook: () => useSignInEmail() });

describe("useSignInEmail", () => {
  it.each([
    { url: "/sign-in/code#email=ada%40acme.dev", expected: "ada@acme.dev" },
    { url: "/sign-in/code", expected: "" },
  ])("should read $expected from $url", async ({ url, expected }) => {
    const { result } = await renderEmail(url);
    expect(result.current).toBe(expected);
  });

  it("should prefer the email passed with the navigation over the link", async () => {
    const { result, router } = await renderEmail("/sign-in/code#email=old%40acme.dev");
    await act(() =>
      router.navigate({
        href: "/sign-in/code#email=old%40acme.dev",
        state: { email: "ada@acme.dev" },
      }),
    );
    expect(result.current).toBe("ada@acme.dev");
  });
});
