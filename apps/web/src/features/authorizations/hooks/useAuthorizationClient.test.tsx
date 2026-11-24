import { describe, expect, it } from "bun:test";

import { renderHookAtRoute } from "@/testing";

import { useAuthorizationClient } from "./useAuthorizationClient";

const renderClient = (params: { clientId: string; signedIn: boolean }) =>
  renderHookAtRoute({
    context: { session: params.signedIn ? { user: { id: "u1" } } : null },
    path: "/oauth/consent",
    url: "/oauth/consent",
    seed: (queryClient) =>
      ["authOAuthPublicClient", "authOAuthPreloginClient"].forEach((id) =>
        queryClient.setQueryData([{ _id: id, clientId: params.clientId }], {
          client_name: id,
          logo_uri: "https://cdn.example.com/logo.png",
        }),
      ),
    useHook: () => useAuthorizationClient(params.clientId),
  });

describe("useAuthorizationClient", () => {
  it.each([
    { signedIn: true, expected: "authOAuthPublicClient" },
    { signedIn: false, expected: "authOAuthPreloginClient" },
  ])(
    "should describe the client from $expected when signed in is $signedIn",
    async ({ signedIn, expected }) => {
      const { result } = await renderClient({ clientId: "https://example.com/client", signedIn });
      expect(result.current).toEqual({
        brandLogo: undefined,
        logoUrl: "https://cdn.example.com/logo.png",
        name: expected,
      });
    },
  );

  it("should use the bundled logo of a known client", async () => {
    const { result } = await renderClient({
      clientId: "https://claude.ai/oauth/claude-code-client-metadata",
      signedIn: true,
    });
    expect(result.current?.brandLogo).toBeDefined();
    expect(result.current?.logoUrl).toBeUndefined();
  });

  it("should not load a logo for a client that is not a url", async () => {
    const { result } = await renderClient({ clientId: "local-cli", signedIn: true });
    expect(result.current?.logoUrl).toBeUndefined();
  });

  it("should fall back to a generic name without a client id", async () => {
    const { result } = await renderHookAtRoute({
      context: { session: null },
      path: "/oauth/consent",
      url: "/oauth/consent",
      useHook: () => useAuthorizationClient(""),
    });
    expect(result.current).toMatchObject({ logoUrl: undefined, name: "An app" });
  });
});
