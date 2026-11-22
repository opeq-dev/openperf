import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { OnboardingProjectPage } from "@/features/onboarding/pages";
import { ensureOrganization } from "@/libs/organization";

const searchSchema = z.object({
  organization: z.string().catch(""),
});

export const Route = createFileRoute("/onboarding/project")({
  validateSearch: searchSchema,
  beforeLoad: ({ context, search, preload }) =>
    ensureOrganization({
      queryClient: context.queryClient,
      session: context.session,
      organizationSlug: search.organization,
      preload,
    }),
  component: OnboardingProjectPage,
});
