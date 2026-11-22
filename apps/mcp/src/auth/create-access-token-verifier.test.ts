import { MCP_ORGANIZATION_CLAIM } from "@openperf/shared";
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from "jose";
import { describe, expect, it } from "vite-plus/test";

import { createAccessTokenVerifier } from "./create-access-token-verifier";

const issuer = "https://api.test/api/auth";
const audience = "https://mcp.test/mcp";
const { privateKey, publicKey } = await generateKeyPair("ES256");
const { privateKey: foreignKey } = await generateKeyPair("ES256");

const verify = createAccessTokenVerifier({
  audience,
  issuer,
  keys: createLocalJWKSet({
    keys: [{ ...(await exportJWK(publicKey)), kid: "key-1", alg: "ES256" }],
  }),
});

interface SignParams {
  claims?: Record<string, unknown>;
  expiresAt?: number | string;
  key?: CryptoKey;
  typ?: string;
}

const sign = ({
  claims = {},
  expiresAt = "5m",
  key = privateKey,
  typ = "at+jwt",
}: SignParams = {}) =>
  new SignJWT({
    iss: issuer,
    aud: audience,
    sub: "user-1",
    azp: "client-1",
    [MCP_ORGANIZATION_CLAIM]: "org-1",
    scope: "mcp:read mcp:write",
    ...claims,
  })
    .setProtectedHeader({ alg: "ES256", kid: "key-1", typ })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(key);

describe("createAccessTokenVerifier", () => {
  it("should read the user, client, organization and scopes of a valid access token", async () => {
    expect(await verify(await sign())).toEqual({
      userId: "user-1",
      clientId: "client-1",
      organizationId: "org-1",
      scopes: ["mcp:read", "mcp:write"],
    });
  });

  it("should give no scopes when the token has no scope claim", async () => {
    expect(await verify(await sign({ claims: { scope: undefined } }))).toMatchObject({
      scopes: [],
    });
  });

  it.each([
    { reason: "another audience", params: { claims: { aud: "https://other.test/mcp" } } },
    { reason: "another issuer", params: { claims: { iss: "https://evil.test" } } },
    { reason: "an id token type", params: { typ: "JWT" } },
    { reason: "an expired lifetime", params: { expiresAt: Math.floor(Date.now() / 1000) - 60 } },
    { reason: "a foreign signature", params: { key: foreignKey } },
    { reason: "no subject", params: { claims: { sub: undefined } } },
    { reason: "no authorized party", params: { claims: { azp: undefined } } },
    { reason: "no organization", params: { claims: { [MCP_ORGANIZATION_CLAIM]: undefined } } },
  ])("should reject a token with $reason", async ({ params }) => {
    expect(await verify(await sign(params))).toBeNull();
  });

  it("should reject a value that is not a token", async () => {
    expect(await verify("not-a-token")).toBeNull();
  });
});
