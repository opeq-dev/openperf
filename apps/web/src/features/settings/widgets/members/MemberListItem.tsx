import { Trans, useLingui } from "@lingui/react/macro";
import { Avatar, Badge, type DialogConfirmPayload, type DialogHandle, List } from "@openperf/deft";
import type { MemberRole } from "@openperf/shared";

import { AuditLogLink } from "@/features/audit-log/components";

import { MemberRoleSelect, MemberRowMenu } from "../../components";
import { getMemberRoleLabel, toMemberRole } from "../../libs";

interface MemberListItemProps {
  canManage: boolean;
  handle: DialogHandle<DialogConfirmPayload>;
  isOwner: boolean;
  member: MemberRow;
  onRoleChange: (role: MemberRole) => void;
  payload: DialogConfirmPayload;
  self: boolean;
}

interface MemberRow {
  createdAt: Date;
  id: string;
  role: string;
  user: { email: string; id: string; name: string };
}

export const MemberListItem = ({
  member,
  self,
  canManage,
  isOwner,
  handle,
  payload,
  onRoleChange,
}: MemberListItemProps) => {
  const { i18n } = useLingui();
  const role = toMemberRole(member.role);

  return (
    <List.Item>
      <List.Icon shape="circle" variant="tile">
        <Avatar.Root size="lg">
          {(member.user.name || member.user.email).charAt(0).toUpperCase()}
        </Avatar.Root>
      </List.Icon>
      <List.Header>
        <List.Label className="flex items-center gap-1.5">
          {member.user.name}
          {self && (
            <Badge.Root>
              <Trans>You</Trans>
            </Badge.Root>
          )}
        </List.Label>
        <List.Description>{member.user.email}</List.Description>
      </List.Header>
      <List.Actions>
        {isOwner && <AuditLogLink actorId={member.user.id} />}
        {role && canManage && !self && (isOwner || role !== "owner") ? (
          <MemberRoleSelect
            allowOwner={isOwner}
            className="w-28 justify-between"
            onValueChange={onRoleChange}
            size="sm"
            value={role}
            variant="field"
          />
        ) : (
          <span className="w-28 text-muted">{getMemberRoleLabel(member.role, i18n)}</span>
        )}
        {(self || (canManage && (isOwner || member.role !== "owner"))) && (
          <MemberRowMenu handle={handle} payload={payload} self={self} />
        )}
      </List.Actions>
    </List.Item>
  );
};
