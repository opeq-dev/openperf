import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Dialog, type DialogConfirmPayload, type DialogHandle, List } from "@openperf/deft";
import { IconDeviceDesktop, IconDeviceMobile, IconLogout } from "@tabler/icons-react";
import { sift } from "radashi";

import { Timestamp } from "@/components/timestamp";
import { cn } from "@/libs/tailwind";
import { useAuth } from "@/providers/auth-provider";

import { parseUserAgent } from "../../libs";

interface SessionListItemProps {
  current: boolean;
  handle: DialogHandle<DialogConfirmPayload>;
  onRevoke: () => void;
  session: SessionRow;
}

interface SessionRow {
  id: string;
  ipAddress?: null | string | undefined;
  token: string;
  updatedAt: Date;
  userAgent?: null | string | undefined;
}

export const SessionListItem = ({ session, current, handle, onRevoke }: SessionListItemProps) => {
  const { t } = useLingui();
  const { signOut, isSigningOut } = useAuth();
  const agent = parseUserAgent(session.userAgent);
  const device = sift([agent.browser, agent.system]).join(" · ") || t`Unknown device`;

  return (
    <List.Item>
      <List.Icon
        className={cn(current && "bg-accent-subtle text-accent ring-accent/30")}
        variant="tile"
      >
        {agent.system === "iOS" || agent.system === "Android" ? (
          <IconDeviceMobile />
        ) : (
          <IconDeviceDesktop />
        )}
      </List.Icon>
      <List.Header>
        <List.Label title={session.userAgent ?? undefined}>{device}</List.Label>
        <List.Description>
          {session.ipAddress && `${session.ipAddress} · `}
          <Timestamp date={session.updatedAt} display="relative" />
        </List.Description>
      </List.Header>
      <List.Actions>
        {current ? (
          <Button.Root
            className="text-danger"
            disabled={isSigningOut}
            loading={isSigningOut}
            onClick={() => void signOut()}
            size="sm"
            variant="field"
          >
            <IconLogout />
            <Trans>Sign out</Trans>
          </Button.Root>
        ) : (
          <Dialog.Trigger
            handle={handle}
            payload={{
              title: t`Revoke this session?`,
              description: sift([device, session.ipAddress]).join(" · "),
              confirmLabel: t`Revoke`,
              confirmVariant: "danger",
              onConfirm: onRevoke,
            }}
            render={<Button.Root size="sm" variant="field" />}
          >
            <Trans>Revoke</Trans>
          </Dialog.Trigger>
        )}
      </List.Actions>
    </List.Item>
  );
};
