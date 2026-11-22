import { createFileRoute, redirect } from "@tanstack/react-router";

import { SignInCodePage } from "@/features/auth/pages";

export const Route = createFileRoute("/oauth/sign-in/code")({
  beforeLoad: ({ context, location }) => {
    if (context.session) {
      throw redirect({ href: `/oauth/sign-in${location.searchStr}` });
    }
  },
  component: SignInCodePage,
});
