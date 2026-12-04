import { useLingui } from "@lingui/react/macro";
import { List, Section } from "@openperf/deft";

import { CopyValue } from "@/components/copy-value";
import { buildProjectDsn } from "@/features/projects/libs";
import { readPublicEnv } from "@/functions/isomorphic";
import type { ProjectSummary } from "@/libs/api";

interface ProjectConnectionSectionProps {
  project: ProjectSummary;
}

export const ProjectConnectionSection = ({ project }: ProjectConnectionSectionProps) => {
  const { t } = useLingui();
  const { ingestOrigin } = readPublicEnv();

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Connection`}</Section.Title>
      </Section.Header>
      <List.Root>
        <List.Field label="DSN">
          <CopyValue
            label="DSN"
            value={buildProjectDsn({ dsn: project.dsn, ingestOrigin })}
            variant="field"
          />
        </List.Field>
        <List.Field label={t`Endpoint`}>
          <CopyValue label={t`Endpoint`} value={new URL(ingestOrigin).origin} variant="field" />
        </List.Field>
        <List.Field label={t`Project ID`}>
          <CopyValue label={t`Project ID`} value={project.id} variant="field" />
        </List.Field>
      </List.Root>
    </Section.Root>
  );
};
