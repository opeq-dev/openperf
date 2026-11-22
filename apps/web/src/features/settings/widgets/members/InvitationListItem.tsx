import { Trans, useLingui } from "@lingui/react/macro";
import {
  Button,
  Dialog,
  type DialogConfirmPayload,
  type DialogHandle,
  List,
  Menu,
} from "@openperf/deft";
import { IconDots, IconLink, IconMail, IconMailForward, IconX } from "@tabler/icons-react";

import { Timestamp } from "@/components/timestamp";

import { getMemberRoleLabel } from "../../libs";

interface InvitationListItemProps {
  cancelPayload: DialogConfirmPayload;
  canManage: boolean;
  handle: DialogHandle<DialogConfirmPayload>;
  invitation: InvitationRow;
  onCopyLink: () => void;
  onResend: () => void;
}

interface InvitationRow {
  email: string;
  expiresAt: Date;
  id: string;
  role: string;
}

export const InvitationListItem = ({
  invitation,
  canManage,
  handle,
  cancelPayload,
  onCopyLink,
  onResend,
}: InvitationListItemProps) => {
  const { t, i18n } = useLingui();

  return (
    <List.Item>
      <List.Icon variant="tile">
        <IconMail />
      </List.Icon>
      <List.Header>
        <List.Label>{invitation.email}</List.Label>
        <List.Description>
          {getMemberRoleLabel(invitation.role, i18n)}
          {" · "}
          <Trans>
            Expires <Timestamp date={invitation.expiresAt} display="relative" />
          </Trans>
        </List.Description>
      </List.Header>
      {canManage && (
        <List.Actions>
          <Menu.Root modal={false}>
            <Menu.Trigger
              render={
                <Button.Root
                  aria-label={t`Invitation actions`}
                  shape="square"
                  size="sm"
                  variant="ghost"
                />
              }
            >
              <IconDots />
            </Menu.Trigger>
            <Menu.Content align="end">
              <Menu.Item onClick={onCopyLink}>
                <IconLink />
                <Trans>Copy invitation link</Trans>
              </Menu.Item>
              <Menu.Item onClick={onResend}>
                <IconMailForward />
                <Trans>Send email again</Trans>
              </Menu.Item>
              <Menu.Item
                render={
                  <Dialog.Trigger handle={handle} nativeButton={false} payload={cancelPayload} />
                }
                tone="danger"
              >
                <IconX />
                <Trans>Cancel invitation</Trans>
              </Menu.Item>
            </Menu.Content>
          </Menu.Root>
        </List.Actions>
      )}
    </List.Item>
  );
};
