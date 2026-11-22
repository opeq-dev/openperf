import { Trans, useLingui } from "@lingui/react/macro";
import { Dialog, type DialogHandle, Field, Input, Select } from "@openperf/deft";
import { useQuery } from "@tanstack/react-query";
import { type SubmitEvent, useState } from "react";

import { DialogForm } from "@/components/dialog-form";
import { type CodeMapping, integrationRepositoriesOptions } from "@/libs/api";
import { useOrganization } from "@/providers/organization-provider";

import { useCodeMappingCreate, useCodeMappingUpdate } from "../../hooks";
import type { CodeMappingDialogPayload } from "../../types";

interface CodeMappingRootFieldsProps {
  onChange: (roots: CodeMappingRoots) => void;
  roots: CodeMappingRoots;
}

interface CodeMappingRoots {
  sourceRoot: string;
  stackRoot: string;
}

const CodeMappingRootFields = ({ roots, onChange }: CodeMappingRootFieldsProps) => {
  const { t } = useLingui();

  return (
    <>
      <Field.Root>
        <Field.Label htmlFor="code-mapping-stack-root">
          <Trans>Stack root</Trans>
        </Field.Label>
        <Input.Root
          autoComplete="off"
          id="code-mapping-stack-root"
          maxLength={512}
          onChange={(event) => onChange({ ...roots, stackRoot: event.target.value })}
          placeholder="/app/"
          value={roots.stackRoot}
        />
        <Field.Description>
          {t`The start of file paths in stack traces, such as /app/ or webpack://app/. Leave it empty to match every path.`}
        </Field.Description>
      </Field.Root>
      <Field.Root>
        <Field.Label htmlFor="code-mapping-source-root">
          <Trans>Source root</Trans>
        </Field.Label>
        <Input.Root
          autoComplete="off"
          id="code-mapping-source-root"
          maxLength={512}
          onChange={(event) => onChange({ ...roots, sourceRoot: event.target.value })}
          placeholder="packages/api/"
          value={roots.sourceRoot}
        />
        <Field.Description>
          {t`The folder in the repository that the stack root points to. Leave it empty for the repository root.`}
        </Field.Description>
      </Field.Root>
    </>
  );
};

interface CodeMappingFormProps {
  integrationId: string;
  mapping: CodeMapping | null;
  onDone: () => void;
}

const CodeMappingForm = ({ integrationId, mapping, onDone }: CodeMappingFormProps) => {
  const { projects } = useOrganization();
  const repositories = useQuery(integrationRepositoriesOptions({ path: { id: integrationId } }));
  const create = useCodeMappingCreate();
  const update = useCodeMappingUpdate();

  const [projectId, setProjectId] = useState(mapping?.projectId ?? projects[0]?.id ?? "");
  const [chosenRepositoryId, setChosenRepositoryId] = useState(mapping?.repository.id);

  const [roots, setRoots] = useState<CodeMappingRoots>({
    stackRoot: mapping?.stackRoot ?? "",
    sourceRoot: mapping?.sourceRoot ?? "",
  });

  const repositoryId = chosenRepositoryId ?? repositories.data?.[0]?.id ?? "";
  const pending = create.isPending || create.isSuccess || update.isPending || update.isSuccess;

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const fields = {
      repositoryId,
      stackRoot: roots.stackRoot.trim(),
      sourceRoot: roots.sourceRoot.trim(),
    };

    if (mapping) {
      update.mutate({ id: mapping.id, body: fields }, { onSuccess: onDone });
      return;
    }

    create.mutate({ ...fields, projectId }, { onSuccess: onDone });
  };

  return (
    <DialogForm
      description={
        <Trans>
          Stack frames whose path starts with the stack root link to files under the source root.
        </Trans>
      }
      onSubmit={submit}
      pending={pending}
      submitDisabled={!projectId || !repositoryId}
      submitLabel={mapping ? <Trans>Save</Trans> : <Trans>Add mapping</Trans>}
      title={mapping ? <Trans>Edit code mapping</Trans> : <Trans>Add code mapping</Trans>}
    >
      <Field.Root>
        <Field.Label htmlFor="code-mapping-project">
          <Trans>Project</Trans>
        </Field.Label>
        <Select.Root
          disabled={Boolean(mapping)}
          items={projects.map((project) => ({ value: project.id, label: project.name }))}
          onValueChange={(next: null | string) => next && setProjectId(next)}
          value={projectId || null}
        >
          <Select.Trigger className="w-full justify-between" id="code-mapping-project" />
          <Select.Content>
            {projects.map((project) => (
              <Select.Item key={project.id} value={project.id}>
                {project.name}
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Root>
      </Field.Root>
      <Field.Root>
        <Field.Label htmlFor="code-mapping-repository">
          <Trans>Repository</Trans>
        </Field.Label>
        <Select.Root
          disabled={!repositories.data?.length}
          items={(repositories.data ?? []).map((repository) => ({
            value: repository.id,
            label: repository.name,
          }))}
          onValueChange={(next: null | string) => next && setChosenRepositoryId(next)}
          value={repositoryId || null}
        >
          <Select.Trigger className="w-full justify-between" id="code-mapping-repository" />
          <Select.Content>
            {(repositories.data ?? []).map((repository) => (
              <Select.Item key={repository.id} value={repository.id}>
                {repository.name}
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Root>
      </Field.Root>
      <CodeMappingRootFields onChange={setRoots} roots={roots} />
    </DialogForm>
  );
};

interface CodeMappingDialogProps {
  handle: DialogHandle<CodeMappingDialogPayload>;
  integrationId: string;
}

export const CodeMappingDialog = ({ integrationId, handle }: CodeMappingDialogProps) => (
  <Dialog.Root handle={handle}>
    {({ payload }) =>
      payload ? (
        <Dialog.Content showClose={false}>
          <CodeMappingForm
            integrationId={integrationId}
            mapping={payload.mapping}
            onDone={() => handle.close()}
          />
        </Dialog.Content>
      ) : null
    }
  </Dialog.Root>
);
