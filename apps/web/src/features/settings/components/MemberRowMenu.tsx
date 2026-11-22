import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Dialog, type DialogConfirmPayload, type DialogHandle, Menu } from "@openperf/deft";
import { IconDoorExit, IconDots, IconUserMinus } from "@tabler/icons-react";

interface MemberRowMenuProps {
  handle: DialogHandle<DialogConfirmPayload>;
  payload: DialogConfirmPayload;
  self: boolean;
}

export const MemberRowMenu = ({ self, handle, payload }: MemberRowMenuProps) => {
  const { t } = useLingui();

  return (
    <Menu.Root modal={false}>
      <Menu.Trigger
        render={
          <Button.Root aria-label={t`Member actions`} shape="square" size="sm" variant="ghost" />
        }
      >
        <IconDots />
      </Menu.Trigger>
      <Menu.Content align="end">
        <Menu.Item
          render={<Dialog.Trigger handle={handle} nativeButton={false} payload={payload} />}
          tone="danger"
        >
          {self ? <IconDoorExit /> : <IconUserMinus />}
          {self ? <Trans>Leave organization</Trans> : <Trans>Remove from organization</Trans>}
        </Menu.Item>
      </Menu.Content>
    </Menu.Root>
  );
};
