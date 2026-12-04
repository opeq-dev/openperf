import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { Code, type CodeLanguage, Panel, Section, Steps } from "@openperf/deft";
import { IconArrowUpRight } from "@tabler/icons-react";

import { buildProjectDsn } from "@/features/projects/libs";
import { readPublicEnv } from "@/functions/isomorphic";
import type { ProjectSummary, ProjectType } from "@/libs/api";
import { cn } from "@/libs/tailwind";

interface SetupStep {
  filename?: string;
  language: CodeLanguage;
  title: MessageDescriptor;
  toSnippet: (dsn: string) => string;
}

const installStep: SetupStep = {
  title: msg`Install the SDK`,
  language: "bash",
  toSnippet: () => "npm i @openperf/sdk",
};

const setupSteps: Record<ProjectType, SetupStep[]> = {
  js: [
    installStep,
    {
      title: msg`Call init as early as possible in your entry file`,
      language: "typescript",
      toSnippet: (dsn) =>
        `import { init } from "@openperf/sdk/browser";\n\ninit({ dsn: "${dsn}" });`,
    },
  ],
  node: [
    installStep,
    {
      title: msg`Put init in its own file`,
      filename: "instrument.mjs",
      language: "javascript",
      toSnippet: (dsn) => `import { init } from "@openperf/sdk/node";\n\ninit({ dsn: "${dsn}" });`,
    },
    {
      title: msg`Load it before your app`,
      language: "bash",
      toSnippet: () => "node --import ./instrument.mjs app.mjs",
    },
  ],
  bun: [
    installStep,
    {
      title: msg`Put init in its own file`,
      filename: "instrument.ts",
      language: "typescript",
      toSnippet: (dsn) => `import { init } from "@openperf/sdk/node";\n\ninit({ dsn: "${dsn}" });`,
    },
    {
      title: msg`Load it before your app`,
      language: "bash",
      toSnippet: () => "bun --preload ./instrument.ts app.ts",
    },
  ],
};

interface ProjectSetupSectionProps {
  project: ProjectSummary;
}

export const ProjectSetupSection = ({ project }: ProjectSetupSectionProps) => {
  const { i18n, t } = useLingui();
  const dsn = buildProjectDsn({ dsn: project.dsn, ingestOrigin: readPublicEnv().ingestOrigin });

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Set up the SDK`}</Section.Title>
      </Section.Header>
      <Panel.Root className="px-4">
        <Steps.Root>
          {setupSteps[project.type].map((step) => (
            <Steps.Item key={step.title.id}>
              <Steps.Title>{i18n._(step.title)}</Steps.Title>
              <Steps.Content>
                <Code.Root
                  code={step.toSnippet(dsn)}
                  filename={step.filename}
                  language={step.language}
                  lineNumbers={false}
                />
              </Steps.Content>
            </Steps.Item>
          ))}
        </Steps.Root>
        <a
          className={cn(
            "inline-flex items-center gap-1 self-start text-muted",
            "hover:text-default",
            "[&_svg]:size-4",
          )}
          href="https://openperf.app/docs"
          rel="noreferrer"
          target="_blank"
        >
          <Trans>Quickstart</Trans>
          <IconArrowUpRight />
        </a>
      </Panel.Root>
    </Section.Root>
  );
};
