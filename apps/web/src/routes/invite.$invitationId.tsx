import { createFileRoute } from "@tanstack/react-router";

import { invitationQueryOptions } from "@/features/organizations/api";
import { getInvitationErrorCode } from "@/features/organizations/libs";
import {
  InvitationPage,
  InvitationPageFallback,
  InvitationPagePending,
} from "@/features/organizations/pages";

export const Route = createFileRoute("/invite/$invitationId")({
  loader: async ({ context, params }) => ({
    errorCode: await context.queryClient
      .query(invitationQueryOptions(params.invitationId))
      .then(() => null, getInvitationErrorCode),
  }),
  pendingComponent: InvitationPagePending,
  errorComponent: () => <InvitationPageFallback code="" />,
  component: InvitationPage,
});
