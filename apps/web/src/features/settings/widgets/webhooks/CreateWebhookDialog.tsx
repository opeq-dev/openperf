import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Dialog, Field, Input } from "@openperf/deft";
import { webhookEventTypes } from "@openperf/shared";
import { IconPlus } from "@tabler/icons-react";
import { useNavigate } from "@tanstack/react-router";
import { type SubmitEvent, useState } from "react";

import { DialogForm } from "@/components/dialog-form";
import type { Webhook } from "@/libs/api";

import { useWebhookCreate } from "../../hooks";

interface CreateWebhookFormProps {
  onCreated: (webhook: Webhook) => void;
}

const CreateWebhookForm = ({ onCreated }: CreateWebhookFormProps) => {
  const { t } = useLingui();
  const create = useWebhookCreate();
  const [url, setUrl] = useState("");

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    create.mutate({ url: url.trim(), events: [...webhookEventTypes] }, { onSuccess: onCreated });
  };

  return (
    <DialogForm
      description={
        <Trans>The endpoint gets every event from all projects. You can pick events later.</Trans>
      }
      onSubmit={submit}
      pending={create.isPending || create.isSuccess}
      submitLabel={<Trans>Add webhook</Trans>}
      title={<Trans>Add webhook</Trans>}
    >
      <Field.Root>
        <Field.Label htmlFor="webhook-create-url">
          <Trans>Endpoint URL</Trans>
        </Field.Label>
        <Input.Root
          autoComplete="off"
          id="webhook-create-url"
          onChange={(event) => setUrl(event.target.value)}
          pattern="https://.*"
          placeholder="https://example.com/webhooks/openperf"
          required={true}
          title={t`Enter an HTTPS URL`}
          type="url"
          value={url}
        />
      </Field.Root>
    </DialogForm>
  );
};

export const CreateWebhookDialog = () => {
  const navigate = useNavigate();
  const [handle] = useState(() => Dialog.createHandle());

  return (
    <>
      <Dialog.Trigger handle={handle} render={<Button.Root />}>
        <IconPlus />
        <Trans>Add webhook</Trans>
      </Dialog.Trigger>
      <Dialog.Root handle={handle}>
        <Dialog.Content showClose={false} size="sm">
          <CreateWebhookForm
            onCreated={(webhook) => {
              handle.close();
              void navigate({
                from: "/$organizationSlug",
                to: "/$organizationSlug/settings/organization/api/webhooks/$webhookId",
                params: { webhookId: webhook.id },
              });
            }}
          />
        </Dialog.Content>
      </Dialog.Root>
    </>
  );
};
