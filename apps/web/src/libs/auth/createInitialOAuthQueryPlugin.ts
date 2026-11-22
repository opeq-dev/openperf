import type { BetterAuthClientPlugin } from "better-auth/client";
import { z } from "zod";

const isOAuthPage = () =>
  typeof window !== "undefined" && window.location.pathname.startsWith("/oauth/");

const initialOAuthQuery = isOAuthPage() ? window.location.search.slice(1) : "";

const bodySchema = z.record(z.string(), z.unknown()).catch({});

const readBody = (body: unknown) => {
  if (typeof body !== "string") {
    return bodySchema.parse(body ?? {});
  }

  try {
    return bodySchema.parse(JSON.parse(body));
  } catch {
    return {};
  }
};

export const createInitialOAuthQueryPlugin = () =>
  ({
    id: "initial-oauth-query",
    fetchPlugins: [
      {
        id: "initial-oauth-query",
        name: "initial-oauth-query",
        hooks: {
          onRequest: (context) => {
            if (initialOAuthQuery && context.method !== "GET" && isOAuthPage()) {
              context.body = JSON.stringify({
                ...readBody(context.body),
                oauth_query: initialOAuthQuery,
              });
            }

            return context;
          },
        },
      },
    ],
  }) satisfies BetterAuthClientPlugin;
