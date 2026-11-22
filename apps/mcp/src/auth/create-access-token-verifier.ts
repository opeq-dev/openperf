import { MCP_ORGANIZATION_CLAIM } from "@openperf/shared";
import { jwtVerify, type JWTVerifyGetKey } from "jose";
import { z } from "zod";

import type { VerifyAccessToken } from "../types";

interface CreateAccessTokenVerifierParams {
  audience: string;
  issuer: string;
  keys: JWTVerifyGetKey;
}

const claimsSchema = z.object({
  sub: z.string().min(1),
  azp: z.string().min(1),
  [MCP_ORGANIZATION_CLAIM]: z.string().min(1),
  scope: z.string().default(""),
});

export const createAccessTokenVerifier =
  ({ audience, issuer, keys }: CreateAccessTokenVerifierParams): VerifyAccessToken =>
  async (token) => {
    const claims = await jwtVerify(token, keys, { audience, issuer, typ: "at+jwt" })
      .then(({ payload }) => claimsSchema.safeParse(payload))
      .catch(() => null);

    return claims?.success
      ? {
          userId: claims.data.sub,
          clientId: claims.data.azp,
          organizationId: claims.data[MCP_ORGANIZATION_CLAIM],
          scopes: claims.data.scope.split(" ").filter(Boolean),
        }
      : null;
  };
