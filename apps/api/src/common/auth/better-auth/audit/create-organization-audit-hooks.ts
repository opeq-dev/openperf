import { tryGetCurrentAuthEndpointContext } from "@better-auth/core/context";
import { type AuditEventInput, deleteOrganizationAuditEvents } from "@openperf/server/audit";

import { recordAuthEvent } from "./record-auth-event";
import type { AuthAuditDeps, AuthUser } from "./types";

interface CreateOrganizationAuditHooksParams extends Pick<AuthAuditDeps, "clickhouse"> {}

interface InvitationHookData {
  invitation: { email: string; id: string; organizationId: string; role: string };
}

interface MemberHookData {
  member: { organizationId: string; role: string; userId: string };
  user: AuthUser;
}

interface RecordParams {
  actor?: AuthUser;
  event: AuditEventInput;
  organizationId: string;
}

const toInvitationTarget = ({ invitation }: InvitationHookData) => ({
  type: "invitation",
  id: invitation.id,
  label: invitation.email,
});

const toMemberTarget = ({ member, user }: MemberHookData) => ({
  type: "user",
  id: member.userId,
  label: user.name || user.email,
});

export const createOrganizationAuditHooks = ({
  clickhouse,
}: CreateOrganizationAuditHooksParams) => {
  const record = async ({ actor, event, organizationId }: RecordParams) => {
    const endpoint = tryGetCurrentAuthEndpointContext();
    const user = actor ?? endpoint?.context.session?.user;

    if (user) {
      await recordAuthEvent({
        clickhouse,
        event,
        headers: endpoint?.headers,
        organizationIds: [organizationId],
        user,
      });
    }
  };

  return {
    afterUpdateOrganization: async (data: {
      organization: { id: string; name: string; slug: string } | null;
      user: AuthUser;
    }) => {
      if (data.organization) {
        const { id, name, slug } = data.organization;
        await record({
          actor: data.user,
          organizationId: id,
          event: {
            action: "organization.updated",
            target: { type: "organization", id, label: name },
            details: { name, slug },
          },
        });
      }
    },
    afterDeleteOrganization: async (data: { organization: { id: string } }) =>
      deleteOrganizationAuditEvents({ clickhouse, organizationId: data.organization.id }),
    afterCreateInvitation: async (data: { inviter: AuthUser } & InvitationHookData) =>
      record({
        actor: data.inviter,
        organizationId: data.invitation.organizationId,
        event: {
          action: "invitation.sent",
          target: toInvitationTarget(data),
          details: { role: data.invitation.role },
        },
      }),
    afterAcceptInvitation: async (data: { user: AuthUser } & InvitationHookData) =>
      record({
        actor: data.user,
        organizationId: data.invitation.organizationId,
        event: { action: "invitation.accepted", target: toInvitationTarget(data) },
      }),
    afterCancelInvitation: async (data: { cancelledBy: AuthUser } & InvitationHookData) =>
      record({
        actor: data.cancelledBy,
        organizationId: data.invitation.organizationId,
        event: { action: "invitation.canceled", target: toInvitationTarget(data) },
      }),
    afterUpdateMemberRole: async (data: { previousRole: string } & MemberHookData) =>
      record({
        organizationId: data.member.organizationId,
        event: {
          action: "member.role_changed",
          target: toMemberTarget(data),
          details: { before: { role: data.previousRole }, after: { role: data.member.role } },
        },
      }),
    afterRemoveMember: async (data: MemberHookData) =>
      record({
        organizationId: data.member.organizationId,
        event: {
          action: "member.removed",
          target: toMemberTarget(data),
          details: { role: data.member.role },
        },
      }),
  };
};
