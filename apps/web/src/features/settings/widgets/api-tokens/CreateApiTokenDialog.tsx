import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Dialog, Field, Input } from "@openperf/deft";
import { IconPlus } from "@tabler/icons-react";
import { type SubmitEvent, useState } from "react";

import { CopyValue } from "@/components/copy-value";
import { DialogForm } from "@/components/dialog-form";
import type { ApiTokenCreated } from "@/libs/api";

import { useApiTokenCreate } from "../../hooks";

const CreateApiTokenForm = () => {
  const { t } = useLingui();
  const create = useApiTokenCreate();
  const [name, setName] = useState("");
  const [created, setCreated] = useState<ApiTokenCreated | null>(null);

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    create.mutate({ name: name.trim() }, { onSuccess: setCreated });
  };

  if (created) {
    return (
      <>
        <Dialog.Header>
          <Dialog.Title>
            <Trans>Copy your token</Trans>
          </Dialog.Title>
          <Dialog.Description>
            <Trans>Copy the token for {created.name} now. You won't see it again.</Trans>
          </Dialog.Description>
        </Dialog.Header>
        <Dialog.Body>
          <CopyValue label={t`API token`} value={created.token} />
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.Close render={<Button.Root variant="primary" />}>
            <Trans>Done</Trans>
          </Dialog.Close>
        </Dialog.Footer>
      </>
    );
  }

  return (
    <DialogForm
      description={
        <Trans>
          The token acts as the organization. It can manage projects, environments, releases and
          source maps, and use the MCP server.
        </Trans>
      }
      onSubmit={submit}
      pending={create.isPending}
      submitLabel={<Trans>Create token</Trans>}
      title={<Trans>New API token</Trans>}
    >
      <Field.Root>
        <Field.Label htmlFor="api-token-name">
          <Trans>Name</Trans>
        </Field.Label>
        <Input.Root
          autoComplete="off"
          id="api-token-name"
          maxLength={80}
          onChange={(event) => setName(event.target.value)}
          placeholder={t`GitHub Actions`}
          required={true}
          value={name}
        />
      </Field.Root>
    </DialogForm>
  );
};

export const CreateApiTokenDialog = () => {
  const [handle] = useState(() => Dialog.createHandle());

  return (
    <>
      <Dialog.Trigger handle={handle} render={<Button.Root />}>
        <IconPlus />
        <Trans>New token</Trans>
      </Dialog.Trigger>
      <Dialog.Root handle={handle}>
        <Dialog.Content showClose={false} size="sm">
          <CreateApiTokenForm />
        </Dialog.Content>
      </Dialog.Root>
    </>
  );
};
