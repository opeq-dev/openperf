import { Trans } from "@lingui/react/macro";
import { Menu } from "@openperf/deft";
import { IconPlus, IconUserPlus } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";

import { useOrganizationRole } from "@/features/organizations/hooks";

export const AppShellManageItems = () => {
  const role = useOrganizationRole();

  if (!role.canManage) {
    return null;
  }

  return (
    <>
      <Menu.Separator />
      <Menu.Item
        render={
          <Link from="/$organizationSlug" to="/$organizationSlug/settings/organization/members" />
        }
      >
        <IconUserPlus />
        <Trans>Invite members</Trans>
      </Menu.Item>
      <Menu.Item
        render={
          <Link
            from="/$organizationSlug"
            to="/$organizationSlug/settings/organization/projects/new"
          />
        }
      >
        <IconPlus />
        <Trans>New project</Trans>
      </Menu.Item>
    </>
  );
};
