import { Backdrop, Dialog, Shell } from "@openperf/deft";
import { HotkeysProvider } from "@tanstack/react-hotkeys";
import { useRouterState } from "@tanstack/react-router";
import { type ReactNode, useEffect, useState } from "react";

import { useLastAppHref } from "@/hooks";
import { appHotkeys } from "@/libs/hotkeys";
import { isAppHref, toRoutePathname } from "@/libs/navigation";
import { useOrganization } from "@/providers/organization-provider";
import { HotkeysDialog } from "@/widgets/hotkeys-dialog";

import { AppShellSidebar } from "./AppShellSidebar";

interface AppShellProps {
  children: ReactNode;
}

export const AppShell = ({ children }: AppShellProps) => {
  const { organization } = useOrganization();
  const pathname = useRouterState({
    select: (state) => toRoutePathname(state.location.pathname),
  });
  const href = useRouterState({ select: (state) => state.location.href });
  const [, setLastAppHref] = useLastAppHref(organization.slug);
  const [hotkeysDialog] = useState(() => Dialog.createHandle());

  useEffect(() => {
    if (isAppHref(href, organization.slug)) {
      setLastAppHref(href);
    }
  }, [href, organization.slug, setLastAppHref]);

  return (
    <HotkeysProvider appHotkeys={appHotkeys} defaultOptions={{ hotkey: { requireReset: true } }}>
      <Shell.Root>
        <Backdrop.Root />
        <AppShellSidebar hotkeysDialog={hotkeysDialog} pathname={pathname} />
        <Shell.Main className="[view-transition-name:page]">{children}</Shell.Main>
      </Shell.Root>
      <HotkeysDialog handle={hotkeysDialog} />
    </HotkeysProvider>
  );
};
