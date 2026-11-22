import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { Plural, Trans, useLingui } from "@lingui/react/macro";
import { Block, Select } from "@openperf/deft";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { SectionToggle } from "@/components/section-toggle";
import { useSectionRows } from "@/hooks";
import {
  type ProjectSummary,
  releaseCommitFindCommitsOptions,
  type ReleaseCommits as ReleaseCommitsData,
  type ReleaseDetail,
  SECTION_ROW_LIMIT,
} from "@/libs/api";

import { mergeReleaseCommits } from "../../libs";
import { ReleaseCommitTable } from "./ReleaseCommitTable";

const releaseCommitStatusMessages: Record<
  Exclude<ReleaseCommitsData["status"], "ok">,
  { description: MessageDescriptor; title: MessageDescriptor }
> = {
  no_previous: {
    title: msg`This is the first release of the project`,
    description: msg`Commits show up from the next release on.`,
  },
  no_ref: {
    title: msg`No commit is known for this release`,
    description: msg`Set the ref of the release or send the vcs.ref.head.revision resource attribute.`,
  },
  no_repository: {
    title: msg`The project isn't linked to a repository`,
    description: msg`Add a code mapping in the source code integration settings.`,
  },
};

interface ReleaseCommitsProps {
  project: (projectId: string) => ProjectSummary | undefined;
  release: Pick<ReleaseDetail, "id" | "projects">;
}

export const ReleaseCommits = ({ release, project }: ReleaseCommitsProps) => {
  const { t, i18n } = useLingui();
  const [projectId, setProjectId] = useState(release.projects[0]?.projectId ?? "");

  const commits = useQuery({
    ...releaseCommitFindCommitsOptions({ path: { id: release.id }, query: { projectId } }),
    enabled: projectId !== "",
  });

  const merged = mergeReleaseCommits(commits.data?.repositories ?? []);
  const section = useSectionRows(merged.commits, SECTION_ROW_LIMIT);
  const status = commits.data && commits.data.status !== "ok" ? commits.data.status : null;
  const projectItems = release.projects.map((component) => ({
    value: component.projectId,
    label: project(component.projectId)?.name ?? component.projectId,
  }));

  const getEmpty = () => {
    if (release.projects.length === 0) {
      return { title: t`No projects in this release` };
    }

    if (status) {
      return {
        title: i18n._(releaseCommitStatusMessages[status].title),
        description: i18n._(releaseCommitStatusMessages[status].description),
      };
    }

    const version = commits.data?.base?.version;

    return {
      title: version ? t`No commits since ${version}` : t`No commits since the previous release`,
    };
  };

  const empty = getEmpty();

  return (
    <Block.Root aria-label={t`Commits`}>
      <Block.Header>
        <Block.Title>
          <Trans>Commits</Trans>
        </Block.Title>
        {commits.data?.status === "ok" && (
          <Block.Meta>
            <Plural one="# commit" other="# commits" value={merged.total} />
          </Block.Meta>
        )}
        <Block.Actions>
          {projectItems.length > 1 && (
            <Select.Root
              items={projectItems}
              onValueChange={(next: null | string) => next && setProjectId(next)}
              value={projectId}
            >
              <Select.Trigger aria-label={t`Project`} size="sm" variant="ghost" />
              <Select.Content align="end">
                {projectItems.map((item) => (
                  <Select.Item key={item.value} value={item.value}>
                    {item.label}
                  </Select.Item>
                ))}
              </Select.Content>
            </Select.Root>
          )}
          <SectionToggle section={section} total={merged.commits.length} />
        </Block.Actions>
      </Block.Header>
      <ReleaseCommitTable commits={section.rows} empty={empty} loading={commits.isLoading} />
      {merged.total > merged.commits.length && (
        <p className="text-body-md text-muted">
          <Trans>
            Showing {merged.commits.length} of{" "}
            <Plural one="# commit" other="# commits" value={merged.total} />.
          </Trans>
        </p>
      )}
    </Block.Root>
  );
};
