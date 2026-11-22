import { Trans, useLingui } from "@lingui/react/macro";
import {
  Dialog,
  type DialogHandle,
  Field,
  Input,
  Select,
  Skeleton,
  Textarea,
} from "@openperf/deft";
import { useQuery } from "@tanstack/react-query";
import { type SubmitEvent, useState } from "react";

import { DialogForm } from "@/components/dialog-form";
import type { IssueIntegration } from "@/features/issues/types";
import { type ErrorGroupDetail, getErrorMessage, integrationTeamsOptions } from "@/libs/api";

import { useErrorIssueManager } from "../../hooks";
import { buildIssueDraft, type IssueDraft } from "../../libs";

interface IssueDraftFieldsProps {
  draft: IssueDraft;
  onChange: (draft: IssueDraft) => void;
}

const IssueDraftFields = ({ draft, onChange }: IssueDraftFieldsProps) => (
  <>
    <Field.Root>
      <Field.Label htmlFor="issue-title">
        <Trans>Title</Trans>
      </Field.Label>
      <Input.Root
        autoComplete="off"
        id="issue-title"
        maxLength={255}
        onChange={(event) => onChange({ ...draft, title: event.target.value })}
        required={true}
        value={draft.title}
      />
    </Field.Root>
    <Field.Root>
      <Field.Label htmlFor="issue-description">
        <Trans>Description</Trans>
      </Field.Label>
      <Textarea.Root
        className="min-h-40"
        id="issue-description"
        maxLength={10_000}
        onChange={(event) => onChange({ ...draft, description: event.target.value })}
        value={draft.description}
      />
    </Field.Root>
  </>
);

interface IssueWorkspaceFieldProps {
  integrations: IssueIntegration[];
  onChange: (integrationId: string) => void;
  value: string;
}

const IssueWorkspaceField = ({ integrations, onChange, value }: IssueWorkspaceFieldProps) => (
  <Field.Root>
    <Field.Label htmlFor="issue-workspace">
      <Trans>Workspace</Trans>
    </Field.Label>
    <Select.Root
      items={integrations.map((integration) => ({
        value: integration.id,
        label: integration.name,
      }))}
      onValueChange={(next: null | string) => next && onChange(next)}
      value={value}
    >
      <Select.Trigger className="w-full justify-between" id="issue-workspace" />
      <Select.Content>
        {integrations.map((integration) => (
          <Select.Item key={integration.id} value={integration.id}>
            {integration.name}
          </Select.Item>
        ))}
      </Select.Content>
    </Select.Root>
  </Field.Root>
);

interface CreateIssueFormProps {
  error: ErrorGroupDetail;
  integrations: IssueIntegration[];
  onDone: () => void;
}

const CreateIssueForm = ({ error, integrations, onDone }: CreateIssueFormProps) => {
  const { t, i18n } = useLingui();
  const { create } = useErrorIssueManager(error);
  const [draft, setDraft] = useState(() =>
    buildIssueDraft({ error, url: window.location.href, i18n }),
  );
  const [integrationId, setIntegrationId] = useState(integrations[0]?.id ?? "");
  const [chosenTeamId, setChosenTeamId] = useState<string>();
  const teams = useQuery(integrationTeamsOptions({ path: { id: integrationId } }));

  const defaultTeamId = integrations.find((integration) => integration.id === integrationId)
    ?.settings.defaultTeamId;

  const teamId =
    chosenTeamId ??
    (teams.data?.some((team) => team.id === defaultTeamId) ? defaultTeamId : teams.data?.[0]?.id);

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!teamId) {
      return;
    }

    create.mutate(
      { integrationId, teamId, title: draft.title.trim(), description: draft.description },
      { onSuccess: onDone },
    );
  };

  return (
    <DialogForm
      description={<Trans>The issue links back to this error and shows up in its details.</Trans>}
      onSubmit={submit}
      pending={create.isPending || create.isSuccess}
      submitDisabled={!teamId}
      submitLabel={<Trans>Create issue</Trans>}
      title={<Trans>Create issue</Trans>}
    >
      {integrations.length > 1 && (
        <IssueWorkspaceField
          integrations={integrations}
          onChange={(next) => {
            setIntegrationId(next);
            setChosenTeamId(undefined);
          }}
          value={integrationId}
        />
      )}
      <Field.Root>
        <Field.Label htmlFor="issue-team">
          <Trans>Team</Trans>
        </Field.Label>
        {teams.isPending ? (
          <Skeleton.Root className="h-control-lg" />
        ) : (
          <Select.Root
            disabled={!teams.data?.length}
            items={(teams.data ?? []).map((team) => ({
              value: team.id,
              label: `${team.name} (${team.key})`,
            }))}
            onValueChange={(next: null | string) => next && setChosenTeamId(next)}
            value={teamId ?? null}
          >
            <Select.Trigger className="w-full justify-between" id="issue-team" />
            <Select.Content>
              {(teams.data ?? []).map((team) => (
                <Select.Item key={team.id} value={team.id}>
                  {team.name} ({team.key})
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
        )}
        {teams.isError && (
          <Field.Error
            match={true}
          >{t`Could not load teams: ${getErrorMessage(teams.error, i18n)}`}</Field.Error>
        )}
        {teams.data?.length === 0 && (
          <Field.Description>{t`This workspace has no teams.`}</Field.Description>
        )}
      </Field.Root>
      <IssueDraftFields draft={draft} onChange={setDraft} />
    </DialogForm>
  );
};

interface CreateIssueDialogProps {
  error: ErrorGroupDetail;
  handle: DialogHandle;
  integrations: IssueIntegration[];
}

export const CreateIssueDialog = ({ error, handle, integrations }: CreateIssueDialogProps) => (
  <Dialog.Root handle={handle}>
    <Dialog.Content showClose={false}>
      <CreateIssueForm error={error} integrations={integrations} onDone={() => handle.close()} />
    </Dialog.Content>
  </Dialog.Root>
);
