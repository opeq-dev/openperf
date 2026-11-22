import { useLingui } from "@lingui/react/macro";
import { List, Section } from "@openperf/deft";

import { CopyValue } from "@/components/copy-value";
import { readPublicEnv } from "@/functions/isomorphic";
import type { ProjectSummary } from "@/libs/api";

interface ProjectConnectionSectionProps {
  project: ProjectSummary;
}

export const ProjectConnectionSection = ({ project }: ProjectConnectionSectionProps) => {
  const { t } = useLingui();
  const { host, origin, protocol } = new URL(readPublicEnv().ingestOrigin);

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Connection`}</Section.Title>
      </Section.Header>
      <List.Root>
        <List.Field label="DSN">
          <CopyValue label="DSN" value={`${protocol}//${project.dsn}@${host}`} variant="field" />
        </List.Field>
        <List.Field label={t`Endpoint`}>
          <CopyValue label={t`Endpoint`} value={`${origin}/v1`} variant="field" />
        </List.Field>
      </List.Root>
    </Section.Root>
  );
};
