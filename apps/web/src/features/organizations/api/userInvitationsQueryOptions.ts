import { queryOptions } from "@tanstack/react-query";

import { authClient, unwrapAuthResult } from "@/libs/auth";

export const userInvitationsQueryOptions = () =>
  queryOptions({
    queryKey: [{ _id: "authListUserInvitations" }],
    queryFn: async () =>
      unwrapAuthResult(await authClient.organization.listUserInvitations()).filter(
        (invitation) => invitation.status === "pending",
      ),
  });
