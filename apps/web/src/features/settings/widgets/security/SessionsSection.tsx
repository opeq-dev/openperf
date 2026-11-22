import { Trans, useLingui } from "@lingui/react/macro";
import {
  Button,
  Dialog,
  DialogConfirm,
  type DialogConfirmPayload,
  List,
  Section,
} from "@openperf/deft";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";

import { sessionQueryOptions } from "@/libs/auth";

import { sessionsQueryOptions } from "../../api";
import { useSessionRevoke, useSessionRevokeOthers } from "../../hooks";
import { SessionListItem } from "./SessionListItem";

export const SessionsSection = () => {
  const { t } = useLingui();
  const session = useSuspenseQuery(sessionQueryOptions());
  const sessions = useSuspenseQuery(sessionsQueryOptions());
  const revokeSession = useSessionRevoke();
  const revokeOthers = useSessionRevokeOthers();
  const [handle] = useState(() => Dialog.createHandle<DialogConfirmPayload>());
  const currentToken = session.data?.session.token ?? "";
  const hasOthers = sessions.data.some((item) => item.token !== currentToken);

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Sessions`}</Section.Title>
        {hasOthers && (
          <Section.Actions>
            <Dialog.Trigger
              handle={handle}
              payload={{
                title: t`Sign out of all other sessions?`,
                description: t`Every browser except this one has to sign in again.`,
                confirmLabel: t`Sign out`,
                confirmVariant: "danger",
                onConfirm: () =>
                  revokeOthers.mutate(undefined, { onSuccess: () => handle.close() }),
              }}
              render={<Button.Root />}
            >
              <Trans>Sign out other sessions</Trans>
            </Dialog.Trigger>
          </Section.Actions>
        )}
      </Section.Header>
      <List.Root>
        {sessions.data
          .toSorted(
            (a, b) =>
              Number(b.token === currentToken) - Number(a.token === currentToken) ||
              new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
          )
          .map((item) => (
            <SessionListItem
              current={item.token === currentToken}
              handle={handle}
              key={item.id}
              onRevoke={() => revokeSession.mutate(item.token, { onSuccess: () => handle.close() })}
              session={item}
            />
          ))}
      </List.Root>
      <DialogConfirm handle={handle} pending={revokeSession.isPending || revokeOthers.isPending} />
    </Section.Root>
  );
};
