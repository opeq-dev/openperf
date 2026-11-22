import { type DialogHandle, Logo, Sidebar } from "@openperf/deft";
import { Link } from "@tanstack/react-router";
import { Suspense } from "react";

import { AppShellLinks } from "./AppShellLinks";
import { AppShellMenu } from "./AppShellMenu";
import { AppShellNav } from "./AppShellNav";
import { AppShellUser } from "./AppShellUser";

interface AppShellSidebarProps {
  hotkeysDialog: DialogHandle;
  pathname: string;
}

export const AppShellSidebar = ({ hotkeysDialog, pathname }: AppShellSidebarProps) => (
  <Sidebar.Root>
    <Sidebar.Header>
      <Link from="/$organizationSlug" to="/$organizationSlug">
        <Logo.Root />
      </Link>
      <AppShellMenu />
    </Sidebar.Header>
    <Sidebar.Content>
      <AppShellNav pathname={pathname} />
    </Sidebar.Content>
    <Sidebar.Footer>
      <AppShellLinks hotkeysDialog={hotkeysDialog} />
      <Suspense fallback={null}>
        <AppShellUser />
      </Suspense>
    </Sidebar.Footer>
  </Sidebar.Root>
);
