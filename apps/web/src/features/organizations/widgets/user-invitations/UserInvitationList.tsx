import { Trans, useLingui } from "@lingui/react/macro";
import { Avatar, List, Separator } from "@openperf/deft";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { getMemberRoleLabel } from "@/features/settings/libs";

import { userInvitationsQueryOptions } from "../../api";

export const UserInvitationList = () => {
  const { i18n } = useLingui();
  const invitations = useQuery(userInvitationsQueryOptions());

  if (!invitations.data?.length) {
    return null;
  }

  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-body-md font-medium text-default">
        <Trans>You're invited to</Trans>
      </h2>
      <List.Root className="bg-default">
        {invitations.data.map((invitation) => (
          <List.Item
            key={invitation.id}
            render={<Link params={{ invitationId: invitation.id }} to="/invite/$invitationId" />}
          >
            <List.Icon shape="circle" variant="tile">
              <Avatar.Root alt={invitation.organizationName} size="sm" tone="inverse">
                {invitation.organizationName.charAt(0).toUpperCase()}
              </Avatar.Root>
            </List.Icon>
            <List.Header>
              <List.Label>{invitation.organizationName}</List.Label>
              <List.Description>{getMemberRoleLabel(invitation.role, i18n)}</List.Description>
            </List.Header>
            <List.Chevron />
          </List.Item>
        ))}
      </List.Root>
      <Separator.Root>
        <Trans>or create your own</Trans>
      </Separator.Root>
    </div>
  );
};
