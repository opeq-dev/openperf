import { createHash } from "node:crypto";

import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { MCP_READ_SCOPE } from "@openperf/shared";
import { z } from "zod";

import { postTestAuth } from "./post-test-auth";

interface RequestTestOAuthConsentParams {
  app: NestFastifyApplication;
  cookie: string;
}

const redirectSchema = z.object({ url: z.string() });

export const requestTestOAuthConsent = async ({ app, cookie }: RequestTestOAuthConsentParams) => {
  const redirectUri = "http://127.0.0.1:9999/callback";
  const codeVerifier = `${crypto.randomUUID()}${crypto.randomUUID()}`;
  const registered = await postTestAuth({
    app,
    path: "/oauth2/register",
    payload: {
      client_name: `client-${crypto.randomUUID()}`,
      redirect_uris: [redirectUri],
      token_endpoint_auth_method: "none",
    },
  });
  const clientId = z.object({ client_id: z.string() }).parse(registered.json()).client_id;
  const authorized = await app.inject({
    method: "GET",
    url: "/api/auth/oauth2/authorize",
    headers: { cookie, accept: "application/json" },
    query: {
      response_type: "code",
      client_id: clientId,
      redirect_uri: redirectUri,
      scope: MCP_READ_SCOPE,
      state: "state-1",
      code_challenge: createHash("sha256").update(codeVerifier).digest("base64url"),
      code_challenge_method: "S256",
    },
  });
  const postLoginUrl = new URL(redirectSchema.parse(authorized.json()).url);
  const continued = await postTestAuth({
    app,
    cookie,
    path: "/oauth2/continue",
    payload: { postLogin: true, oauth_query: postLoginUrl.search.slice(1) },
  });

  return {
    clientId,
    codeVerifier,
    redirectUri,
    postLoginUrl,
    nextUrl: new URL(redirectSchema.parse(continued.json()).url),
  };
};
