import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Menu, useCopy } from "@openperf/deft";
import { IconDots, IconHash, IconLink } from "@tabler/icons-react";
import { Link, useNavigate } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { HotkeyKbd } from "@/components/hotkey";
import { PageLayoutBack } from "@/components/page-layout";
import { useDetailHotkeys } from "@/hooks";

import type { PerformanceList } from "../../constants";

interface DetailToolbarProps {
  children?: ReactNode;
  list: PerformanceList;
  title: string;
}

export const DetailToolbar = ({ children, list, title }: DetailToolbarProps) => {
  const { t } = useLingui();
  const copy = useCopy();
  const navigate = useNavigate();
  const copyLink = () =>
    copy(window.location.href, {
      title: t`Link copied`,
      description: t`Paste it to share this page.`,
    });

  useDetailHotkeys({
    onBack: () => void navigate({ from: "/$organizationSlug", to: list.to }),
    onCopyLink: copyLink,
  });

  return (
    <header className="flex items-center justify-between gap-2">
      <PageLayoutBack render={<Link from="/$organizationSlug" to={list.to} />} />
      <Menu.Root>
        <Menu.Trigger
          render={
            <Button.Root aria-label={t`More actions`} shape="square" size="sm" variant="ghost" />
          }
        >
          <IconDots />
        </Menu.Trigger>
        <Menu.Content align="end">
          <Menu.Item onClick={copyLink} trailing={<HotkeyKbd id="detail.copyLink" />}>
            <IconLink />
            <Trans>Copy link</Trans>
          </Menu.Item>
          <Menu.Item onClick={() => copy(title, { title: t`Name copied`, description: title })}>
            <IconHash />
            <Trans>Copy name</Trans>
          </Menu.Item>
          {children}
        </Menu.Content>
      </Menu.Root>
    </header>
  );
};
