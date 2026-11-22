import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { Dialog, type DialogHandle, Sidebar } from "@openperf/deft";
import {
  IconBook,
  IconExternalLink,
  IconKeyboard,
  IconLifebuoy,
  IconSettings,
} from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";

import { HotkeyKbd } from "@/components/hotkey";

const links = [
  { href: "https://docs.openperf.app", label: msg`Docs`, icon: IconBook },
  { href: "https://github.com/opeq-dev/openperf/issues", label: msg`Support`, icon: IconLifebuoy },
] as const;

interface AppShellLinksProps {
  hotkeysDialog: DialogHandle;
}

export const AppShellLinks = ({ hotkeysDialog }: AppShellLinksProps) => {
  const { i18n } = useLingui();

  return (
    <>
      {links.map((link) => (
        <Sidebar.Item
          href={link.href}
          icon={link.icon}
          key={link.href}
          rel="noreferrer"
          target="_blank"
          trailing={<IconExternalLink className="size-3" />}
        >
          {i18n._(link.label)}
        </Sidebar.Item>
      ))}
      <Sidebar.Item
        icon={IconKeyboard}
        render={<Dialog.Trigger handle={hotkeysDialog} />}
        trailing={<HotkeyKbd id="general.help" />}
      >
        <Trans>Keyboard shortcuts</Trans>
      </Sidebar.Item>
      <Sidebar.Item
        icon={IconSettings}
        render={<Link from="/$organizationSlug" to="/$organizationSlug/settings" />}
      >
        <Trans>Settings</Trans>
      </Sidebar.Item>
    </>
  );
};
