import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Dialog, Menu, useCopy } from "@openperf/deft";
import { IconDots, IconHash, IconLink, IconTrash } from "@tabler/icons-react";

import { HotkeyKbd } from "@/components/hotkey";
import { useOrganizationRole } from "@/features/organizations/hooks";
import type { Release } from "@/libs/api";

import type { ReleaseDeletion } from "../../hooks";

interface ReleaseActionsMenuProps {
  deletion: ReleaseDeletion;
  onCopyLink?: () => void;
  release: Pick<Release, "id" | "version">;
}

export const ReleaseActionsMenu = ({ deletion, onCopyLink, release }: ReleaseActionsMenuProps) => {
  const { t } = useLingui();
  const role = useOrganizationRole();
  const copy = useCopy();

  return (
    <Menu.Root modal={false}>
      <Menu.Trigger
        render={
          <Button.Root aria-label={t`Release actions`} shape="square" size="sm" variant="ghost" />
        }
      >
        <IconDots />
      </Menu.Trigger>
      <Menu.Content align="end">
        {onCopyLink && (
          <Menu.Item onClick={onCopyLink} trailing={<HotkeyKbd id="detail.copyLink" />}>
            <IconLink />
            <Trans>Copy link</Trans>
          </Menu.Item>
        )}
        <Menu.Item
          onClick={() => copy(release.id, { title: t`Release ID copied`, description: release.id })}
        >
          <IconHash />
          <Trans>Copy release ID</Trans>
        </Menu.Item>
        {role.canManage && (
          <>
            <Menu.Separator />
            <Menu.Item
              render={
                <Dialog.Trigger
                  handle={deletion.handle}
                  nativeButton={false}
                  payload={deletion.getPayload(release)}
                />
              }
              tone="danger"
            >
              <IconTrash />
              <Trans>Delete release</Trans>
            </Menu.Item>
          </>
        )}
      </Menu.Content>
    </Menu.Root>
  );
};
