import { createFileRoute, useRouteContext } from "@tanstack/react-router";

import { SignInPage } from "@/features/auth/pages";
import { AuthorizationSignInPage } from "@/features/authorizations/pages";
import { getAuthMethodsOptions } from "@/libs/api";

const OAuthSignInPage = () => {
  const { session } = useRouteContext({ from: "__root__" });

  return session ? <AuthorizationSignInPage /> : <SignInPage />;
};

export const Route = createFileRoute("/oauth/sign-in/")({
  loader: async ({ context }) => {
    if (!context.session) {
      await context.queryClient.query(getAuthMethodsOptions()).catch(() => undefined);
    }
  },
  component: OAuthSignInPage,
});
