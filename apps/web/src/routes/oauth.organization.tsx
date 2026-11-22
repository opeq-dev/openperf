import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { authorizationClientQueryOptions } from "@/features/authorizations/api";
import { AuthorizationOrganizationPage } from "@/features/authorizations/pages";
import { RouteErrorPage } from "@/features/route-errors/pages";
import { getOrganizationListOptions, mcpSettingsFindOrganizationsOptions } from "@/libs/api";

const searchSchema = z.looseObject({
  client_id: z.string().catch(""),
});

export const Route = createFileRoute("/oauth/organization")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ clientId: search.client_id }),
  loader: async ({ context, deps }) => {
    if (context.session) {
      await Promise.all([
        context.queryClient.query(getOrganizationListOptions()),
        context.queryClient.query(mcpSettingsFindOrganizationsOptions()),
        context.queryClient.query(authorizationClientQueryOptions(deps.clientId, true)),
      ]);
    }
  },
  errorComponent: RouteErrorPage,
  component: AuthorizationOrganizationPage,
});
