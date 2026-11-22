import { Avatar } from "@openperf/deft";

import type { Organization } from "@/libs/api";

interface OrganizationAvatarProps {
  organization: Organization;
}

export const OrganizationAvatar = ({ organization }: OrganizationAvatarProps) => (
  <Avatar.Root
    alt={organization.name}
    size="sm"
    src={organization.logo ?? undefined}
    tone="inverse"
  >
    {organization.name.charAt(0).toUpperCase() || "?"}
  </Avatar.Root>
);
