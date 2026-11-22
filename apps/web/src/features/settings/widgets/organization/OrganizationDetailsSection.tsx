import { useLingui } from "@lingui/react/macro";
import { List, Section } from "@openperf/deft";

import { InlineTextField } from "@/components/inline-text-field";
import { useOrganizationRole } from "@/features/organizations/hooks";
import { getAuthErrorMessage } from "@/libs/auth";
import { SLUG_PATTERN } from "@/libs/slug";
import { useOrganization } from "@/providers/organization-provider";

import { SettingsImagePicker } from "../../components";
import {
  useOrganizationRemoveLogo,
  useOrganizationUpdate,
  useOrganizationUploadLogo,
} from "../../hooks";

export const OrganizationDetailsSection = () => {
  const { i18n, t } = useLingui();
  const { organization } = useOrganization();
  const role = useOrganizationRole();
  const update = useOrganizationUpdate();
  const uploadLogo = useOrganizationUploadLogo();
  const removeLogo = useOrganizationRemoveLogo();

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Organization`}</Section.Title>
      </Section.Header>
      <List.Root>
        <List.Field description={t`PNG, JPG or WebP · 5 MB`} label={t`Logo`}>
          <SettingsImagePicker
            disabled={!role.canManage}
            key={organization.id}
            name={organization.name}
            onRemove={() => removeLogo.mutateAsync()}
            onSelect={(file) => uploadLogo.mutateAsync(file)}
            shape="square"
            src={organization.logo}
            variant="field"
          />
        </List.Field>
        <List.Field htmlFor="organization-name" label={t`Name`}>
          <InlineTextField
            disabled={!role.canManage}
            getErrorMessage={(error) => getAuthErrorMessage(error, i18n)}
            id="organization-name"
            maxLength={80}
            onCommit={(name) => update.mutateAsync({ name })}
            validate={(name) => (name ? undefined : t`Enter a name`)}
            value={organization.name}
            variant="field"
          />
        </List.Field>
        <List.Field htmlFor="organization-slug" label={t`Slug`}>
          <InlineTextField
            disabled={!role.canManage}
            font="mono"
            getErrorMessage={(error) => getAuthErrorMessage(error, i18n)}
            id="organization-slug"
            maxLength={48}
            onCommit={(slug) => update.mutateAsync({ slug })}
            validate={(slug) =>
              SLUG_PATTERN.test(slug) ? undefined : t`Use lowercase letters, digits and dashes`
            }
            value={organization.slug}
            variant="field"
          />
        </List.Field>
      </List.Root>
    </Section.Root>
  );
};
