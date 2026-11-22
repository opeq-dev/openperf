import { Plural, Trans, useLingui } from "@lingui/react/macro";
import { Block, DataTable } from "@openperf/deft";
import { useQuery } from "@tanstack/react-query";

import { SectionToggle } from "@/components/section-toggle";
import { useSectionRows } from "@/hooks";
import {
  type ProjectSummary,
  type ReleaseDetail,
  releaseFindHealthOptions,
  SECTION_ROW_LIMIT,
} from "@/libs/api";

import { createProjectHealthColumns } from "./createProjectHealthColumns";

interface ReleaseProjectsProps {
  project: (projectId: string) => ProjectSummary | undefined;
  release: Pick<ReleaseDetail, "id">;
}

export const ReleaseProjects = ({ release, project }: ReleaseProjectsProps) => {
  const { t, i18n } = useLingui();
  const health = useQuery(releaseFindHealthOptions({ path: { id: release.id } }));
  const projects = health.data?.projects ?? [];
  const section = useSectionRows(projects, SECTION_ROW_LIMIT);

  return (
    <Block.Root aria-label={t`Projects`}>
      <Block.Header>
        <Block.Title>
          <Trans>Projects</Trans>
        </Block.Title>
        {health.data && (
          <Block.Meta>
            <Plural one="# project" other="# projects" value={projects.length} />
          </Block.Meta>
        )}
        <Block.Actions>
          <SectionToggle section={section} total={projects.length} />
        </Block.Actions>
      </Block.Header>
      <DataTable
        columns={createProjectHealthColumns({ i18n, project })}
        data={section.rows}
        empty={
          health.isSuccess
            ? { title: <Trans>No project health for this release yet</Trans> }
            : undefined
        }
        getRowId={(row) => row.projectId}
        loadingRows={2}
        pending={health.isPending}
      />
    </Block.Root>
  );
};
