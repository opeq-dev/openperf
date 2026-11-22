import { createFileRoute, redirect } from "@tanstack/react-router";

import { SignInEmailPage } from "@/features/auth/pages";

export const Route = createFileRoute("/oauth/sign-in/email")({
  beforeLoad: ({ context, location }) => {
    if (context.session) {
      throw redirect({ href: `/oauth/sign-in${location.searchStr}` });
    }
  },
  component: SignInEmailPage,
});
