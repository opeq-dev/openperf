import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Menu, useCopy } from "@openperf/deft";
import { IconCopy, IconDots, IconLink } from "@tabler/icons-react";
import { Link, useNavigate } from "@tanstack/react-router";

import { HotkeyKbd } from "@/components/hotkey";
import { PageLayoutBack } from "@/components/page-layout";
import { useDetailHotkeys } from "@/hooks";
import type { ReplaySummary } from "@/libs/api";

interface ReplayToolbarProps {
  replay: Pick<ReplaySummary, "sessionId">;
}

export const ReplayToolbar = ({ replay }: ReplayToolbarProps) => {
  const { t } = useLingui();
  const copy = useCopy();
  const navigate = useNavigate();
  const copyLink = () => {
    return copy(window.location.href, {
      title: t`Link copied`,
      description: t`Paste it to share this replay.`,
    });
  };

  useDetailHotkeys({
    onBack: () => void navigate({ from: "/$organizationSlug", to: "/$organizationSlug/replays" }),
    onCopyLink: copyLink,
  });

  return (
    <header className="flex items-center justify-between gap-2">
      <PageLayoutBack render={<Link from="/$organizationSlug" to="/$organizationSlug/replays" />} />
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
          <Menu.Item
            onClick={() => {
              return copy(replay.sessionId, {
                title: t`Session ID copied`,
                description: replay.sessionId,
              });
            }}
          >
            <IconCopy />
            <Trans>Copy session ID</Trans>
          </Menu.Item>
        </Menu.Content>
      </Menu.Root>
    </header>
  );
};
