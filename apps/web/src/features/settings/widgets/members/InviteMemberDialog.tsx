import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Dialog, Field, Input } from "@openperf/deft";
import type { MemberRole } from "@openperf/shared";
import { IconUserPlus } from "@tabler/icons-react";
import { type SubmitEvent, useState } from "react";

import { DialogForm } from "@/components/dialog-form";

import { MemberRoleSelect } from "../../components";
import { useMemberInvite } from "../../hooks";

interface InviteMemberFormProps {
  isOwner: boolean;
  onDone: () => void;
}

const InviteMemberForm = ({ isOwner, onDone }: InviteMemberFormProps) => {
  const { t } = useLingui();
  const invite = useMemberInvite();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<MemberRole>("member");

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    invite.mutate({ email: email.trim(), role }, { onSuccess: onDone });
  };

  return (
    <DialogForm
      description={
        <Trans>
          OpenPerf emails them a link. You can also copy it from the pending invitations.
        </Trans>
      }
      onSubmit={submit}
      pending={invite.isPending || invite.isSuccess}
      submitLabel={<Trans>Send invitation</Trans>}
      title={<Trans>Invite member</Trans>}
    >
      <Field.Root>
        <Field.Label htmlFor="invite-email">
          <Trans>Email</Trans>
        </Field.Label>
        <Input.Root
          autoComplete="off"
          id="invite-email"
          onChange={(event) => setEmail(event.target.value)}
          placeholder={t`teammate@example.com`}
          required={true}
          type="email"
          value={email}
        />
      </Field.Root>
      <Field.Root>
        <Field.Label>
          <Trans>Role</Trans>
        </Field.Label>
        <MemberRoleSelect
          allowOwner={isOwner}
          className="w-full justify-between"
          onValueChange={setRole}
          value={role}
        />
      </Field.Root>
    </DialogForm>
  );
};

interface InviteMemberDialogProps {
  isOwner: boolean;
}

export const InviteMemberDialog = ({ isOwner }: InviteMemberDialogProps) => {
  const [handle] = useState(() => Dialog.createHandle());

  return (
    <>
      <Dialog.Trigger handle={handle} render={<Button.Root />}>
        <IconUserPlus />
        <Trans>Invite</Trans>
      </Dialog.Trigger>
      <Dialog.Root handle={handle}>
        <Dialog.Content showClose={false} size="sm">
          <InviteMemberForm isOwner={isOwner} onDone={() => handle.close()} />
        </Dialog.Content>
      </Dialog.Root>
    </>
  );
};
