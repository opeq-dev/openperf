import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Dialog, Field, Input, Select } from "@openperf/deft";
import { IconPlus } from "@tabler/icons-react";
import { type SubmitEvent, useState } from "react";

import { CopyValue } from "@/components/copy-value";
import { DialogForm } from "@/components/dialog-form";
import { useNow } from "@/hooks";
import type { ApiTokenCreated, ApiTokenScope } from "@/libs/api";
import { formatDate } from "@/libs/format";
import { useDateTimeOptions } from "@/providers/preferences-provider";

import { useApiTokenCreate } from "../../hooks";
import { getApiTokenExpiresAt } from "../../libs";

const scopeLabels: Record<ApiTokenScope, MessageDescriptor> = {
  write: msg`Read and write`,
  read: msg`Read only`,
};

const expirationDays = [7, 30, 90, 365] as const;

type ApiTokenExpiration = "never" | (typeof expirationDays)[number];

interface ApiTokenScopeFieldProps {
  onChange: (scope: ApiTokenScope) => void;
  value: ApiTokenScope;
}

const ApiTokenScopeField = ({ value, onChange }: ApiTokenScopeFieldProps) => {
  const { i18n } = useLingui();

  const items = (["write", "read"] as const).map((scope) => ({
    value: scope,
    label: i18n._(scopeLabels[scope]),
  }));

  return (
    <Field.Root>
      <Field.Label htmlFor="api-token-scope">
        <Trans>Permissions</Trans>
      </Field.Label>
      <Select.Root
        items={items}
        onValueChange={(next: ApiTokenScope | null) => next && onChange(next)}
        value={value}
      >
        <Select.Trigger className="w-full justify-between" id="api-token-scope" />
        <Select.Content>
          {items.map((item) => (
            <Select.Item key={item.value} value={item.value}>
              {item.label}
            </Select.Item>
          ))}
        </Select.Content>
      </Select.Root>
    </Field.Root>
  );
};

interface ApiTokenExpirationFieldProps {
  now: number;
  onChange: (expiration: ApiTokenExpiration) => void;
  value: ApiTokenExpiration;
}

const ApiTokenExpirationField = ({ now, value, onChange }: ApiTokenExpirationFieldProps) => {
  const { i18n, t } = useLingui();
  const { timeZone } = useDateTimeOptions();

  const dayFormat = new Intl.NumberFormat(i18n.locale, {
    style: "unit",
    unit: "day",
    unitDisplay: "long",
  });

  const items: { label: string; value: ApiTokenExpiration }[] = [
    ...expirationDays.map((days) => ({ value: days, label: dayFormat.format(days) })),
    { value: "never", label: t`No expiration` },
  ];

  return (
    <Field.Root>
      <Field.Label htmlFor="api-token-expiration">
        <Trans>Expiration</Trans>
      </Field.Label>
      <Select.Root<ApiTokenExpiration>
        items={items}
        onValueChange={(next) => next && onChange(next)}
        value={value}
      >
        <Select.Trigger className="w-full justify-between" id="api-token-expiration" />
        <Select.Content>
          {items.map((item) => (
            <Select.Item key={item.value} value={item.value}>
              {item.label}
            </Select.Item>
          ))}
        </Select.Content>
      </Select.Root>
      <Field.Description>
        {value === "never"
          ? t`The token works until you revoke it.`
          : t`The token expires on ${formatDate({
              value: getApiTokenExpiresAt({ days: value, now }),
              locale: i18n.locale,
              timeZone,
            })}.`}
      </Field.Description>
    </Field.Root>
  );
};

interface ApiTokenSecretProps {
  token: ApiTokenCreated;
}

const ApiTokenSecret = ({ token }: ApiTokenSecretProps) => {
  const { t } = useLingui();

  return (
    <>
      <Dialog.Header>
        <Dialog.Title>
          <Trans>Copy your token</Trans>
        </Dialog.Title>
        <Dialog.Description>
          <Trans>Copy the token for {token.name} now. You won't see it again.</Trans>
        </Dialog.Description>
      </Dialog.Header>
      <Dialog.Body>
        <CopyValue label={t`API token`} value={token.token} />
      </Dialog.Body>
      <Dialog.Footer>
        <Dialog.Close render={<Button.Root variant="primary" />}>
          <Trans>Done</Trans>
        </Dialog.Close>
      </Dialog.Footer>
    </>
  );
};

const CreateApiTokenForm = () => {
  const { t } = useLingui();
  const now = useNow();
  const create = useApiTokenCreate();
  const [name, setName] = useState("");
  const [scope, setScope] = useState<ApiTokenScope>("write");
  const [expiration, setExpiration] = useState<ApiTokenExpiration>(90);

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    create.mutate({
      name: name.trim(),
      scope,
      expiresAt:
        expiration === "never"
          ? null
          : getApiTokenExpiresAt({ days: expiration, now }).toISOString(),
    });
  };

  if (create.data) {
    return <ApiTokenSecret token={create.data} />;
  }

  return (
    <DialogForm
      description={
        <Trans>The token acts as the organization in the CLI, HTTP API and MCP server.</Trans>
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
      <ApiTokenScopeField onChange={setScope} value={scope} />
      <ApiTokenExpirationField now={now} onChange={setExpiration} value={expiration} />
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
