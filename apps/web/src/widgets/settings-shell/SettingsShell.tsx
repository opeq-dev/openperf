import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { Backdrop, Shell, Sidebar } from "@openperf/deft";
import {
  IconAdjustmentsHorizontal,
  IconArrowLeft,
  IconBell,
  IconBellRinging,
  IconBox,
  IconBuilding,
  IconHistory,
  IconKey,
  IconPlug,
  IconStack2,
  IconUser,
  IconUsers,
} from "@tabler/icons-react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { useOrganizationRole } from "@/features/organizations/hooks";
import { useLastAppHref } from "@/hooks";
import { toRoutePathname } from "@/libs/navigation";
import { useOrganization } from "@/providers/organization-provider";

import { SettingsNavGroup } from "./SettingsNavGroup";

const accountItems = [
  { to: "/$organizationSlug/settings/account", label: msg`Account`, icon: IconUser },
  {
    to: "/$organizationSlug/settings/account/preferences",
    label: msg`Preferences`,
    icon: IconAdjustmentsHorizontal,
  },
  {
    to: "/$organizationSlug/settings/account/notifications",
    label: msg`Notifications`,
    icon: IconBell,
  },
] as const;

const organizationItems = [
  {
    to: "/$organizationSlug/settings/organization/general",
    label: msg`General`,
    icon: IconBuilding,
  },
  {
    to: "/$organizationSlug/settings/organization/projects",
    label: msg`Projects`,
    icon: IconBox,
    matchChildren: true,
  },
  {
    to: "/$organizationSlug/settings/organization/environments",
    label: msg`Environments`,
    icon: IconStack2,
  },
  { to: "/$organizationSlug/settings/organization/members", label: msg`Members`, icon: IconUsers },
  {
    to: "/$organizationSlug/settings/organization/alerts",
    label: msg`Alerts`,
    icon: IconBellRinging,
    matchChildren: true,
  },
  {
    to: "/$organizationSlug/settings/organization/integrations",
    label: msg`Integrations`,
    icon: IconPlug,
    matchChildren: true,
  },
  {
    to: "/$organizationSlug/settings/organization/api",
    label: msg`API`,
    icon: IconKey,
    matchChildren: true,
  },
  {
    to: "/$organizationSlug/settings/organization/audit",
    label: msg`Audit log`,
    icon: IconHistory,
  },
] as const;

interface SettingsShellProps {
  children: ReactNode;
}

export const SettingsShell = ({ children }: SettingsShellProps) => {
  const { t } = useLingui();
  const navigate = useNavigate();
  const pathname = useRouterState({
    select: (state) => toRoutePathname((state.resolvedLocation ?? state.location).pathname),
  });
  const { organization } = useOrganization();
  const role = useOrganizationRole();
  const [lastAppHref] = useLastAppHref(organization.slug);
  const backToApp = () => void navigate({ href: lastAppHref });

  return (
    <Shell.Root>
      <Backdrop.Root />
      <Sidebar.Root>
        <Sidebar.Header>
          <Sidebar.Item
            icon={IconArrowLeft}
            render={<button aria-label={t`Back to app`} onClick={backToApp} type="button" />}
          >
            <Trans>Back</Trans>
          </Sidebar.Item>
        </Sidebar.Header>
        <Sidebar.Content>
          <SettingsNavGroup
            items={accountItems}
            label={<Trans>Personal</Trans>}
            pathname={pathname}
          />
          <SettingsNavGroup
            items={organizationItems.filter(
              (item) =>
                role.isOwner || item.to !== "/$organizationSlug/settings/organization/audit",
            )}
            label={organization.name}
            pathname={pathname}
          />
        </Sidebar.Content>
      </Sidebar.Root>
      <Shell.Main className="[view-transition-name:page]">{children}</Shell.Main>
    </Shell.Root>
  );
};
