import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Field, Input } from "@openperf/deft";
import { type SubmitEvent, useState } from "react";

import { readHost } from "@/functions/isomorphic";
import { isErrorResponse, type Organization } from "@/libs/api";
import { getAuthErrorMessage } from "@/libs/auth";
import { SLUG_PATTERN, slugify } from "@/libs/slug";

import { useOrganizationCreate } from "../hooks";

const SLUG_ERROR_CODES = new Set([
  "ORGANIZATION_ALREADY_EXISTS",
  "ORGANIZATION_SLUG_ALREADY_TAKEN",
  "ORGANIZATION_SLUG_RESERVED",
]);

interface CreateOrganizationFormProps {
  askUserName?: boolean;
  onCreated?: (organization: Organization) => void;
}

export const CreateOrganizationForm = ({ askUserName, onCreated }: CreateOrganizationFormProps) => {
  const { i18n, t } = useLingui();
  const createOrganization = useOrganizationCreate();
  const [userName, setUserName] = useState("");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [slugError, setSlugError] = useState("");
  const value = slugTouched ? slug : slugify(name);

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!SLUG_PATTERN.test(value)) {
      setSlugError(t`Use lowercase letters, digits and dashes`);
      return;
    }

    createOrganization.mutate(
      { name: name.trim(), slug: value, userName: askUserName ? userName.trim() : undefined },
      {
        onSuccess: (organization) => {
          setName("");
          setSlug("");
          setSlugTouched(false);
          onCreated?.(organization);
        },
        onError: (error) => {
          if (isErrorResponse(error) && SLUG_ERROR_CODES.has(error.code)) {
            setSlugError(getAuthErrorMessage(error, i18n));
          }
        },
      },
    );
  };

  return (
    <form className="flex flex-col gap-3.5" onSubmit={submit}>
      {askUserName && (
        <Field.Root>
          <Field.Label htmlFor="organization-user-name">
            <Trans>Your name</Trans>
          </Field.Label>
          <Input.Root
            autoComplete="name"
            id="organization-user-name"
            onChange={(event) => setUserName(event.target.value)}
            placeholder={t`Jane Doe`}
            required={true}
            value={userName}
          />
          <Field.Description>
            <Trans>Shown to your teammates.</Trans>
          </Field.Description>
        </Field.Root>
      )}
      <Field.Root>
        <Field.Label htmlFor="organization-name">
          <Trans>Organization name</Trans>
        </Field.Label>
        <Input.Root
          autoComplete="organization"
          id="organization-name"
          onChange={(event) => setName(event.target.value)}
          placeholder={t`Acme Engineering`}
          required={true}
          value={name}
        />
      </Field.Root>
      <Field.Root invalid={Boolean(slugError)}>
        <Field.Label htmlFor="organization-slug">
          <Trans>URL</Trans>
        </Field.Label>
        <Input.Root
          autoCapitalize="off"
          id="organization-slug"
          onChange={(event) => {
            setSlugTouched(true);
            setSlug(event.target.value);
            setSlugError("");
          }}
          pattern={SLUG_PATTERN.source}
          placeholder={t`acme-engineering`}
          prefix={`${readHost()}/`}
          required={true}
          spellCheck={false}
          value={value}
        />
        <Field.Error match={Boolean(slugError)}>{slugError}</Field.Error>
      </Field.Root>
      <Button.Root
        className="w-full"
        loading={createOrganization.isPending}
        type="submit"
        variant="primary"
      >
        <Trans>Create organization</Trans>
      </Button.Root>
    </form>
  );
};
