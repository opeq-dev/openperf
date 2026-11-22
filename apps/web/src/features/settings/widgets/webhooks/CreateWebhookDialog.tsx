import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Dialog, Field, Input } from "@openperf/deft";
import { webhookEventTypes } from "@openperf/shared";
import { IconPlus } from "@tabler/icons-react";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { DialogForm } from "@/components/dialog-form";

import { useWebhookCreate } from "../../hooks";

export const CreateWebhookDialog = () => {
  const { t } = useLingui();
  const navigate = useNavigate();
  const create = useWebhookCreate();
  const [handle] = useState(() => Dialog.createHandle());
  const [url, setUrl] = useState("");

  return (
    <>
      <Dialog.Trigger handle={handle} render={<Button.Root />}>
        <IconPlus />
        <Trans>Add webhook</Trans>
      </Dialog.Trigger>
      <Dialog.Root handle={handle}>
        <Dialog.Content showClose={false} size="sm">
          <DialogForm
            description={
              <Trans>
                The endpoint gets every event from all projects. You can pick events later.
              </Trans>
            }
            onSubmit={(event) => {
              event.preventDefault();
              create.mutate(
                { url: url.trim(), events: [...webhookEventTypes] },
                {
                  onSuccess: (webhook) => {
                    handle.close();
                    setUrl("");
                    void navigate({
                      from: "/$organizationSlug",
                      to: "/$organizationSlug/settings/organization/api/webhooks/$webhookId",
                      params: { webhookId: webhook.id },
                    });
                  },
                },
              );
            }}
            pending={create.isPending}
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
        </Dialog.Content>
      </Dialog.Root>
    </>
  );
};
