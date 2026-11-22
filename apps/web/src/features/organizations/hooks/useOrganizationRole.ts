import { writableMemberRoles } from "@openperf/shared";
import { useSuspenseQuery } from "@tanstack/react-query";

import { activeMemberQueryOptions } from "@/libs/organization";
import { useOrganization } from "@/providers/organization-provider";

export const useOrganizationRole = () => {
  const { organization } = useOrganization();
  const member = useSuspenseQuery(activeMemberQueryOptions(organization.id));

  return {
    role: member.data.role,
    canManage: writableMemberRoles.has(member.data.role),
    isOwner: member.data.role === "owner",
  };
};
