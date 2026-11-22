import { createFileRoute, Outlet } from "@tanstack/react-router";
import { z } from "zod";

import { AuthLayout } from "@/features/auth/widgets";
import { authorizationClientQueryOptions } from "@/features/authorizations/api";

const searchSchema = z.looseObject({
  client_id: z.string().catch(""),
});

const OAuthSignInLayout = () => (
  <AuthLayout>
    <Outlet />
  </AuthLayout>
);

export const Route = createFileRoute("/oauth/sign-in")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ clientId: search.client_id }),
  loader: async ({ context, deps }) => {
    if (deps.clientId) {
      await context.queryClient
        .query(authorizationClientQueryOptions(deps.clientId, Boolean(context.session)))
        .catch(() => undefined);
    }
  },
  component: OAuthSignInLayout,
});
