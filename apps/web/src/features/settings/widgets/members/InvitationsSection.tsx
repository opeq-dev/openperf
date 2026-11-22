import { useLingui } from "@lingui/react/macro";
import {
  Dialog,
  DialogConfirm,
  type DialogConfirmPayload,
  List,
  Section,
  useCopy,
} from "@openperf/deft";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";

import { useOrganizationRole } from "@/features/organizations/hooks";
import { formatNumber } from "@/libs/format";
import { useOrganization } from "@/providers/organization-provider";

import { invitationsQueryOptions } from "../../api";
import { useInvitationCancel, useMemberInvite } from "../../hooks";
import { toMemberRole } from "../../libs";
import { InvitationListItem } from "./InvitationListItem";

export const InvitationsSection = () => {
  const { i18n, t } = useLingui();
  const { organization } = useOrganization();
  const invitations = useSuspenseQuery(invitationsQueryOptions(organization.id));
  const role = useOrganizationRole();
  const invite = useMemberInvite();
  const cancel = useInvitationCancel();
  const copy = useCopy();
  const [handle] = useState(() => Dialog.createHandle<DialogConfirmPayload>());

  if (invitations.data.length === 0) {
    return null;
  }

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Pending invitations`}</Section.Title>
        <Section.Meta>{formatNumber(invitations.data.length, i18n)}</Section.Meta>
      </Section.Header>
      <List.Root>
        {invitations.data.map((invitation) => (
          <InvitationListItem
            cancelPayload={{
              title: t`Cancel the invitation for ${invitation.email}?`,
              description: t`The invitation link stops working.`,
              confirmLabel: t`Cancel invitation`,
              confirmVariant: "danger",
              onConfirm: () => cancel.mutate(invitation.id, { onSuccess: () => handle.close() }),
            }}
            canManage={role.canManage}
            handle={handle}
            invitation={invitation}
            key={invitation.id}
            onCopyLink={() =>
              copy(new URL(`/invite/${invitation.id}`, window.location.origin).href, {
                title: t`Invitation link copied`,
                description: t`Send it to ${invitation.email} to join.`,
              })
            }
            onResend={() =>
              invite.mutate({
                email: invitation.email,
                role: toMemberRole(invitation.role) ?? "member",
                resend: true,
              })
            }
          />
        ))}
      </List.Root>
      <DialogConfirm handle={handle} pending={cancel.isPending} />
    </Section.Root>
  );
};
