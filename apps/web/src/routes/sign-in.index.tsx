import { createFileRoute } from "@tanstack/react-router";

import { SignInPage } from "@/features/auth/pages";
import { getAuthMethodsOptions } from "@/libs/api";

export const Route = createFileRoute("/sign-in/")({
  loader: async ({ context }) => {
    await context.queryClient.query(getAuthMethodsOptions()).catch(() => undefined);
  },
  component: SignInPage,
});
