import { createFileRoute } from "@tanstack/react-router";

import { OnboardingPage } from "@/features/onboarding/pages";
import { userInvitationsQueryOptions } from "@/features/organizations/api";

export const Route = createFileRoute("/onboarding/")({
  loader: async ({ context }) => {
    await context.queryClient.query(userInvitationsQueryOptions()).catch(() => undefined);
  },
  component: OnboardingPage,
});
