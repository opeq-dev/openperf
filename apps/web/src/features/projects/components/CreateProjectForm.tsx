import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Field, Input } from "@openperf/deft";
import { type SubmitEvent, useState } from "react";

import { type ProjectSummary, type ProjectType, zProjectFramework } from "@/libs/api";

import { useProjectCreate } from "../hooks";
import { ProjectFrameworkSelect } from "./ProjectFrameworkSelect";
import { ProjectTypeSelect } from "./ProjectTypeSelect";

const NOT_SET = "";

interface CreateProjectFormProps {
  onCreated: (project: ProjectSummary) => void;
  onSkip?: () => void;
}

export const CreateProjectForm = ({ onCreated, onSkip }: CreateProjectFormProps) => {
  const { t } = useLingui();
  const createProject = useProjectCreate();
  const [name, setName] = useState("");
  const [type, setType] = useState<ProjectType>("bun");
  const [framework, setFramework] = useState(NOT_SET);

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      return;
    }

    createProject.mutate(
      { name: name.trim(), type, framework: zProjectFramework.safeParse(framework).data },
      { onSuccess: onCreated },
    );
  };

  return (
    <form className="flex flex-col gap-3.5" onSubmit={submit}>
      <Field.Root>
        <Field.Label htmlFor="create-project-name">
          <Trans>Project name</Trans>
        </Field.Label>
        <Input.Root
          id="create-project-name"
          onChange={(event) => setName(event.target.value)}
          placeholder={t`My Bun app`}
          required={true}
          value={name}
        />
      </Field.Root>
      <Field.Root>
        <Field.Label htmlFor="create-project-type">
          <Trans>Type</Trans>
        </Field.Label>
        <ProjectTypeSelect id="create-project-type" onValueChange={setType} value={type} />
        <Field.Description>
          <Trans>Where the telemetry comes from. It can't be changed later.</Trans>
        </Field.Description>
      </Field.Root>
      <Field.Root>
        <Field.Label htmlFor="create-project-framework">
          <Trans>Framework</Trans>
        </Field.Label>
        <ProjectFrameworkSelect
          id="create-project-framework"
          onValueChange={setFramework}
          value={framework}
        />
      </Field.Root>
      <div className="flex flex-wrap justify-end gap-2">
        {onSkip && (
          <Button.Root onClick={onSkip} type="button" variant="ghost">
            <Trans>Skip for now</Trans>
          </Button.Root>
        )}
        <Button.Root
          loading={createProject.isPending || createProject.isSuccess}
          type="submit"
          variant="primary"
        >
          <Trans>Create project</Trans>
        </Button.Root>
      </div>
    </form>
  );
};
