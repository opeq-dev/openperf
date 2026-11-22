import { Menu, Sidebar } from "@openperf/deft";
import { IconCheck } from "@tabler/icons-react";
import { Suspense } from "react";

import { OrganizationAvatar } from "@/features/organizations/components";
import { useSwitchOrganization } from "@/features/organizations/hooks";
import { useOrganization } from "@/providers/organization-provider";

import { AppShellManageItems } from "./AppShellManageItems";

export const AppShellMenu = () => {
  const { organization, organizations } = useOrganization();
  const switchOrganization = useSwitchOrganization();

  return (
    <Menu.Root>
      <Menu.Trigger render={<Sidebar.Pill />}>
        <OrganizationAvatar organization={organization} />
        <span className="truncate">{organization.name}</span>
      </Menu.Trigger>
      <Menu.Content className="max-w-64">
        {organizations.map((item) => (
          <Menu.Item
            key={item.id}
            onClick={() => {
              if (item.id !== organization.id) {
                switchOrganization(item.slug);
              }
            }}
            trailing={item.id === organization.id ? <IconCheck /> : undefined}
          >
            <span className="flex items-center gap-2">
              <OrganizationAvatar organization={item} />
              {item.name}
            </span>
          </Menu.Item>
        ))}
        <Suspense fallback={null}>
          <AppShellManageItems />
        </Suspense>
      </Menu.Content>
    </Menu.Root>
  );
};
