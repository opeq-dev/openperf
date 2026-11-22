import { useLingui } from "@lingui/react/macro";
import { List, Section } from "@openperf/deft";
import { useSuspenseQuery } from "@tanstack/react-query";

import { InlineTextField } from "@/components/inline-text-field";
import { getAuthErrorMessage, sessionQueryOptions } from "@/libs/auth";

import { SettingsImagePicker } from "../../components";
import { useUserRemoveAvatar, useUserUpdate, useUserUploadAvatar } from "../../hooks";
import { ChangeEmailDialog } from "./ChangeEmailDialog";

export const ProfileSection = () => {
  const { i18n, t } = useLingui();
  const session = useSuspenseQuery(sessionQueryOptions());
  const updateUser = useUserUpdate();
  const uploadAvatar = useUserUploadAvatar();
  const removeAvatar = useUserRemoveAvatar();
  const user = session.data?.user;

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Profile`}</Section.Title>
      </Section.Header>
      <List.Root>
        <List.Field description={t`PNG, JPG or WebP · 5 MB`} label={t`Avatar`}>
          <SettingsImagePicker
            key={user?.id}
            name={user?.name ?? user?.email ?? ""}
            onRemove={() => removeAvatar.mutateAsync()}
            onSelect={(file) => uploadAvatar.mutateAsync(file)}
            src={user?.image}
            variant="field"
          />
        </List.Field>
        <List.Field htmlFor="profile-name" label={t`Full name`}>
          <InlineTextField
            getErrorMessage={(error) => getAuthErrorMessage(error, i18n)}
            id="profile-name"
            maxLength={80}
            onCommit={(name) => updateUser.mutateAsync({ name })}
            validate={(name) => (name ? undefined : t`Enter your name`)}
            value={user?.name ?? ""}
            variant="field"
          />
        </List.Field>
        <List.Field label={t`Email`}>
          <span className="flex min-w-0 items-center gap-3">
            <span className="truncate text-secondary">{user?.email}</span>
            <ChangeEmailDialog email={user?.email ?? ""} />
          </span>
        </List.Field>
      </List.Root>
    </Section.Root>
  );
};
