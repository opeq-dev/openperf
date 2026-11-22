import { Trans, useLingui } from "@lingui/react/macro";
import {
  Button,
  Dialog,
  DialogConfirm,
  type DialogConfirmPayload,
  Empty,
  List,
  Section,
} from "@openperf/deft";
import { IconKey } from "@tabler/icons-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";

import { Timestamp } from "@/components/timestamp";

import { passkeysQueryOptions } from "../../api";
import { usePasskeyAdd, usePasskeyDelete } from "../../hooks";

export const PasskeysSection = () => {
  const { t } = useLingui();
  const passkeys = useSuspenseQuery(passkeysQueryOptions());
  const addPasskey = usePasskeyAdd();
  const deletePasskey = usePasskeyDelete();
  const [handle] = useState(() => Dialog.createHandle<DialogConfirmPayload>());

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Passkeys`}</Section.Title>
        <Section.Actions>
          <Button.Root loading={addPasskey.isPending} onClick={() => addPasskey.mutate()}>
            <Trans>Add passkey</Trans>
          </Button.Root>
        </Section.Actions>
      </Section.Header>
      <List.Root>
        {passkeys.data.length === 0 ? (
          <List.Empty>
            <Empty.Title>
              <Trans>No passkeys yet</Trans>
            </Empty.Title>
            <Empty.Description>
              <Trans>
                Sign in with Face ID, Touch ID or a security key instead of an email code.
              </Trans>
            </Empty.Description>
          </List.Empty>
        ) : (
          passkeys.data.map((passkey) => (
            <List.Item key={passkey.id}>
              <List.Icon variant="tile">
                <IconKey />
              </List.Icon>
              <List.Header>
                <List.Label>{passkey.name ?? t`Passkey`}</List.Label>
                <List.Description>
                  <Trans>
                    Added <Timestamp date={new Date(passkey.createdAt)} display="relative" />
                  </Trans>
                </List.Description>
              </List.Header>
              <List.Actions>
                <Dialog.Trigger
                  handle={handle}
                  payload={{
                    title: t`Delete this passkey?`,
                    description: t`You can still sign in with an email code.`,
                    confirmLabel: t`Delete`,
                    confirmVariant: "danger",
                    onConfirm: () =>
                      deletePasskey.mutate(passkey.id, { onSuccess: () => handle.close() }),
                  }}
                  render={<Button.Root size="sm" variant="field" />}
                >
                  <Trans>Delete</Trans>
                </Dialog.Trigger>
              </List.Actions>
            </List.Item>
          ))
        )}
      </List.Root>
      <DialogConfirm handle={handle} pending={deletePasskey.isPending} />
    </Section.Root>
  );
};
