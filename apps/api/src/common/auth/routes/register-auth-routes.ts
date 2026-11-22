import {
  oauthProviderAuthServerMetadata,
  oauthProviderOpenIdConfigMetadata,
} from "@better-auth/oauth-provider";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { FastifyReply, FastifyRequest } from "fastify";

import type { Environment } from "../../../config";
import type { Auth } from "../better-auth";
import { AuthToken } from "../constants";
import { getAuthHeaders } from "../request";
import { toFormBody } from "./to-form-body";

const toRequestBody = (request: FastifyRequest) => {
  if (["GET", "HEAD"].includes(request.method.toUpperCase())) {
    return undefined;
  }

  if (typeof request.body === "string" || request.body instanceof Uint8Array) {
    return Buffer.from(request.body);
  }

  if (request.headers["content-type"]?.startsWith("application/x-www-form-urlencoded")) {
    return toFormBody(request.body);
  }

  return JSON.stringify(request.body ?? {});
};

const createMetadataHandler =
  (handle: (request: Request) => Promise<Response>, environment: Environment) =>
  async (request: FastifyRequest, reply: FastifyReply) => {
    const response = await handle(new Request(new URL(request.url, environment.API_ORIGIN)));

    return reply
      .status(response.status)
      .headers(Object.fromEntries(response.headers))
      .send(await response.text());
  };

export const registerAuthRoutes = (app: NestFastifyApplication, environment: Environment) => {
  const fastify = app.getHttpAdapter().getInstance();
  const auth = app.get<Auth>(AuthToken);

  fastify.route({
    method: ["GET", "POST"],
    url: "/api/auth/*",
    handler: async (request: FastifyRequest, reply: FastifyReply) => {
      if (environment.NODE_ENV === "production" && request.url.startsWith("/api/auth/open-api")) {
        return reply.status(404).send();
      }

      const body = toRequestBody(request);
      const response = await auth.handler(
        new Request(new URL(request.url, environment.API_ORIGIN), {
          method: request.method.toUpperCase(),
          headers: getAuthHeaders(request),
          ...(body === undefined ? {} : { body }),
        }),
      );

      for (const [name, value] of response.headers.entries()) {
        if (name !== "set-cookie") {
          reply.header(name, value);
        }
      }

      const cookieHeaders = response.headers.getSetCookie();

      if (cookieHeaders.length > 0) {
        reply.header("set-cookie", cookieHeaders);
      }

      return reply.status(response.status).send(Buffer.from(await response.arrayBuffer()));
    },
  });

  const authServerMetadata = createMetadataHandler(
    oauthProviderAuthServerMetadata(auth),
    environment,
  );

  fastify.get("/.well-known/oauth-authorization-server", authServerMetadata);
  fastify.get("/.well-known/oauth-authorization-server/api/auth", authServerMetadata);
  fastify.get(
    "/.well-known/openid-configuration/api/auth",
    createMetadataHandler(oauthProviderOpenIdConfigMetadata(auth), environment),
  );
};
