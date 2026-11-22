import type { BetterAuthPlugin } from "better-auth";
import { createAuthEndpoint } from "better-auth/api";

export const createAuthMethodsPlugin = () =>
  ({
    id: "auth-methods",
    endpoints: {
      getAuthMethods: createAuthEndpoint(
        "/auth-methods",
        {
          method: "GET",
          metadata: {
            openapi: {
              operationId: "getAuthMethods",
              description: "List the social providers configured for sign-in",
              responses: {
                "200": {
                  description: "Success",
                  content: {
                    "application/json": {
                      schema: {
                        type: "object",
                        properties: {
                          socialProviders: { type: "array", items: { type: "string" } },
                        },
                        required: ["socialProviders"],
                      },
                    },
                  },
                },
              },
            },
          },
        },
        async (ctx) =>
          ctx.json({
            socialProviders: ctx.context.socialProviders.map((provider) => provider.id),
          }),
      ),
    },
  }) satisfies BetterAuthPlugin;
