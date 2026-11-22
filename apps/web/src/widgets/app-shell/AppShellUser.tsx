import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { Avatar, Menu, Sidebar } from "@openperf/deft";
import {
  IconAdjustmentsHorizontal,
  IconDeviceDesktop,
  IconLogout,
  IconMoon,
  IconSun,
  IconUser,
} from "@tabler/icons-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { sessionQueryOptions } from "@/libs/auth";
import type { Theme } from "@/libs/preferences";
import { useAuth } from "@/providers/auth-provider";
import { usePreferences } from "@/providers/preferences-provider";

const themes = [
  { value: "light", label: msg`Light`, icon: IconSun },
  { value: "dark", label: msg`Dark`, icon: IconMoon },
  { value: "system", label: msg`System`, icon: IconDeviceDesktop },
] as const;

export const AppShellUser = () => {
  const { i18n } = useLingui();
  const { signOut, isSigningOut } = useAuth();
  const session = useSuspenseQuery(sessionQueryOptions());
  const { preferences, updatePreferences } = usePreferences();
  const user = session.data?.user;

  if (!user) {
    return null;
  }

  return (
    <Menu.Root>
      <Menu.Trigger
        render={
          <Sidebar.User
            avatar={
              <Avatar.Root alt={user.name} src={user.image} tone="accent">
                {user.name.charAt(0).toUpperCase() || "?"}
              </Avatar.Root>
            }
          />
        }
      >
        {user.name}
      </Menu.Trigger>
      <Menu.Content className="w-56" side="top">
        <Menu.Item
          render={
            <Link from="/$organizationSlug" to="/$organizationSlug/settings/account/profile" />
          }
        >
          <IconUser />
          <Trans>Profile</Trans>
        </Menu.Item>
        <Menu.Item
          render={
            <Link from="/$organizationSlug" to="/$organizationSlug/settings/account/preferences" />
          }
        >
          <IconAdjustmentsHorizontal />
          <Trans>Preferences</Trans>
        </Menu.Item>
        <Menu.Separator />
        <Menu.RadioGroup
          onValueChange={(theme: Theme) => updatePreferences({ theme })}
          value={preferences.theme}
        >
          {themes.map((item) => (
            <Menu.RadioItem key={item.value} value={item.value}>
              <item.icon />
              {i18n._(item.label)}
            </Menu.RadioItem>
          ))}
        </Menu.RadioGroup>
        <Menu.Separator />
        <Menu.Item disabled={isSigningOut} onClick={() => void signOut()} tone="danger">
          <IconLogout />
          <Trans>Sign out</Trans>
        </Menu.Item>
      </Menu.Content>
    </Menu.Root>
  );
};
