import { useLingui } from "@lingui/react/macro";
import { List, Section } from "@openperf/deft";
import { z } from "zod";

import { InlineTextField } from "@/components/inline-text-field";
import { useOrganizationRole } from "@/features/organizations/hooks";
import { ProjectColorSelect, ProjectFrameworkSelect } from "@/features/projects/components";
import { getProjectTypeLabel } from "@/features/projects/libs";
import {
  getErrorMessage,
  type ProjectSummary,
  zProjectFramework,
  zProjectUpdate,
} from "@/libs/api";

import { NOT_SET } from "../../constants";
import { useProjectUpdate } from "../../hooks";

const originsInputSchema = z
  .string()
  .transform((value) =>
    value
      .split("\n")
      .map((origin) => origin.trim())
      .filter(Boolean),
  )
  .pipe(zProjectUpdate.shape.allowedOrigins.unwrap());

interface ProjectGeneralSectionProps {
  project: ProjectSummary;
}

export const ProjectGeneralSection = ({ project }: ProjectGeneralSectionProps) => {
  const { i18n, t } = useLingui();
  const role = useOrganizationRole();
  const update = useProjectUpdate(project.id, "inline");
  const updateFramework = useProjectUpdate(project.id);
  const updateColor = useProjectUpdate(project.id);

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`General`}</Section.Title>
      </Section.Header>
      <List.Root>
        <List.Field htmlFor="project-name" label={t`Name`}>
          <InlineTextField
            disabled={!role.canManage}
            getErrorMessage={(error) => getErrorMessage(error, i18n)}
            id="project-name"
            maxLength={80}
            onCommit={(name) => update.mutateAsync({ name })}
            validate={(name) => (name ? undefined : t`Enter a name`)}
            value={project.name}
            variant="field"
          />
        </List.Field>
        <List.Field htmlFor="project-framework" label={t`Framework`}>
          <ProjectFrameworkSelect
            disabled={!role.canManage || updateFramework.isPending}
            id="project-framework"
            onValueChange={(next) =>
              updateFramework.mutate({
                framework: zProjectFramework.safeParse(next).data ?? null,
              })
            }
            value={project.framework ?? NOT_SET}
            variant="field"
          />
        </List.Field>
        <List.Field htmlFor="project-color" label={t`Color`}>
          <ProjectColorSelect
            disabled={!role.canManage || updateColor.isPending}
            id="project-color"
            onValueChange={(color) => updateColor.mutate({ color })}
            project={project}
            variant="field"
          />
        </List.Field>
        <List.Field label={t`Type`}>
          <span className="text-secondary">{getProjectTypeLabel(project.type, i18n)}</span>
        </List.Field>
        <List.Field
          description={t`One per line, up to 20. Leave empty to accept any origin.`}
          htmlFor="project-origins"
          label={t`Allowed origins`}
          layout="stacked"
        >
          <InlineTextField
            disabled={!role.canManage}
            font="mono"
            getErrorMessage={(error) => getErrorMessage(error, i18n)}
            id="project-origins"
            multiline={true}
            onCommit={(origins) =>
              update.mutateAsync({ allowedOrigins: originsInputSchema.parse(origins) })
            }
            placeholder="https://app.example.com"
            rows={4}
            validate={(origins) => {
              const parsed = originsInputSchema.safeParse(origins);

              return parsed.success
                ? undefined
                : (parsed.error.issues[0]?.message ?? t`Enter one origin per line, up to 20`);
            }}
            value={project.allowedOrigins.join("\n")}
            variant="field"
          />
        </List.Field>
      </List.Root>
    </Section.Root>
  );
};
