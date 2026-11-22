import { useLingui } from "@lingui/react/macro";
import { Dialog, DialogConfirm, type DialogConfirmPayload, List, Section } from "@openperf/deft";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";

import { useOrganizationRole } from "@/features/organizations/hooks";
import { sessionQueryOptions } from "@/libs/auth";
import { useOrganization } from "@/providers/organization-provider";

import { membersQueryOptions } from "../../api";
import { useMemberRemove, useMemberUpdateRole, useOrganizationLeave } from "../../hooks";
import { MemberListItem } from "./MemberListItem";

export const MembersSection = () => {
  const { t } = useLingui();
  const { organization } = useOrganization();
  const session = useSuspenseQuery(sessionQueryOptions());
  const members = useSuspenseQuery(membersQueryOptions(organization.id));
  const role = useOrganizationRole();
  const updateRole = useMemberUpdateRole();
  const removeMember = useMemberRemove();
  const leave = useOrganizationLeave();
  const [handle] = useState(() => Dialog.createHandle<DialogConfirmPayload>());

  return (
    <Section.Root>
      <List.Root>
        {members.data.map((member) => (
          <MemberListItem
            canManage={role.canManage}
            handle={handle}
            isOwner={role.isOwner}
            key={member.id}
            member={member}
            onRoleChange={(next) => updateRole.mutate({ memberId: member.id, role: next })}
            payload={
              member.user.id === session.data?.user.id
                ? {
                    title: t`Leave ${organization.name}?`,
                    description: t`You lose access to its projects. An owner or admin has to invite you again.`,
                    confirmLabel: t`Leave`,
                    confirmVariant: "danger",
                    onConfirm: () => leave.mutate(organization.id),
                  }
                : {
                    title: t`Remove ${member.user.name}?`,
                    description: t`They lose access to ${organization.name} right away.`,
                    confirmLabel: t`Remove`,
                    confirmVariant: "danger",
                    onConfirm: () =>
                      removeMember.mutate(member.id, { onSuccess: () => handle.close() }),
                  }
            }
            self={member.user.id === session.data?.user.id}
          />
        ))}
      </List.Root>
      <DialogConfirm handle={handle} pending={removeMember.isPending || leave.isPending} />
    </Section.Root>
  );
};
