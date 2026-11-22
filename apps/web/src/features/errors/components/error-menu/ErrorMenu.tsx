import { Trans } from "@lingui/react/macro";
import { Dialog, type DialogHandle, Menu, type MenuHandle } from "@openperf/deft";
import { IconLink, IconLinkOff, IconTicket } from "@tabler/icons-react";

import { HotkeyKbd } from "@/components/hotkey";

interface ErrorMenuProps {
  handle: MenuHandle;
  issue: {
    canCreate: boolean;
    canUnlink: boolean;
    dialog: DialogHandle;
    unlink: () => void;
  };
  onCopyLink: () => void;
}

export const ErrorMenu = ({ handle, issue, onCopyLink }: ErrorMenuProps) => (
  <Menu.Root handle={handle}>
    <Menu.Content align="end">
      {issue.canCreate && (
        <Menu.Item render={<Dialog.Trigger handle={issue.dialog} nativeButton={false} />}>
          <IconTicket />
          <Trans>Create issue</Trans>
        </Menu.Item>
      )}
      {issue.canUnlink && (
        <Menu.Item onClick={issue.unlink}>
          <IconLinkOff />
          <Trans>Unlink issue</Trans>
        </Menu.Item>
      )}
      {(issue.canCreate || issue.canUnlink) && <Menu.Separator />}
      <Menu.Item onClick={onCopyLink} trailing={<HotkeyKbd id="detail.copyLink" />}>
        <IconLink />
        <Trans>Copy link</Trans>
      </Menu.Item>
    </Menu.Content>
  </Menu.Root>
);
