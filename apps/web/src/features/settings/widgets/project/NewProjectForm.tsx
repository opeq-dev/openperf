import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Input, List, Section } from "@openperf/deft";
import { Link } from "@tanstack/react-router";
import { type SubmitEvent, useState } from "react";

import { ProjectFrameworkSelect, ProjectTypeSelect } from "@/features/projects/components";
import { useProjectCreate } from "@/features/projects/hooks";
import { type ProjectSummary, type ProjectType, zProjectFramework } from "@/libs/api";

import { NOT_SET } from "../../constants";

interface NewProjectFormProps {
  onCreated: (project: ProjectSummary) => void;
}

export const NewProjectForm = ({ onCreated }: NewProjectFormProps) => {
  const { t } = useLingui();
  const createProject = useProjectCreate();
  const [name, setName] = useState("");
  const [type, setType] = useState<ProjectType>("bun");
  const [framework, setFramework] = useState(NOT_SET);

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    createProject.mutate(
      { name: name.trim(), type, framework: zProjectFramework.safeParse(framework).data },
      { onSuccess: onCreated },
    );
  };

  return (
    <form className="flex flex-col gap-4" onSubmit={submit}>
      <Section.Root>
        <Section.Header>
          <Section.Title>{t`Project`}</Section.Title>
        </Section.Header>
        <List.Root>
          <List.Field htmlFor="new-project-name" label={t`Name`}>
            <Input.Root
              id="new-project-name"
              maxLength={80}
              onChange={(event) => setName(event.target.value)}
              placeholder={t`My Bun app`}
              required={true}
              value={name}
              variant="field"
            />
          </List.Field>
          <List.Field htmlFor="new-project-type" label={t`Type`}>
            <ProjectTypeSelect
              id="new-project-type"
              onValueChange={setType}
              value={type}
              variant="field"
            />
          </List.Field>
          <List.Field htmlFor="new-project-framework" label={t`Framework`}>
            <ProjectFrameworkSelect
              id="new-project-framework"
              onValueChange={setFramework}
              value={framework}
              variant="field"
            />
          </List.Field>
        </List.Root>
      </Section.Root>
      <div className="flex justify-end gap-2">
        <Button.Root
          render={
            <Link
              from="/$organizationSlug"
              to="/$organizationSlug/settings/organization/projects"
            />
          }
          variant="ghost"
        >
          <Trans>Cancel</Trans>
        </Button.Root>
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
