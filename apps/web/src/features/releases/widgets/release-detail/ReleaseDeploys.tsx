import { Plural, Trans, useLingui } from "@lingui/react/macro";
import { Block, DataTable } from "@openperf/deft";
import { useQuery } from "@tanstack/react-query";

import { SectionToggle } from "@/components/section-toggle";
import { useSectionRows } from "@/hooks";
import {
  type ProjectSummary,
  type ReleaseDetail,
  releaseFindDeploysOptions,
  SECTION_ROW_LIMIT,
} from "@/libs/api";

import { createDeployColumns } from "./createDeployColumns";

interface ReleaseDeploysProps {
  project: (projectId: string) => ProjectSummary | undefined;
  release: Pick<ReleaseDetail, "id">;
}

export const ReleaseDeploys = ({ release, project }: ReleaseDeploysProps) => {
  const { t, i18n } = useLingui();
  const deploys = useQuery(releaseFindDeploysOptions({ path: { id: release.id } }));
  const rows = deploys.data ?? [];
  const section = useSectionRows(rows, SECTION_ROW_LIMIT);

  return (
    <Block.Root aria-label={t`Deploys`}>
      <Block.Header>
        <Block.Title>
          <Trans>Deploys</Trans>
        </Block.Title>
        {deploys.data && (
          <Block.Meta>
            <Plural one="# deploy" other="# deploys" value={rows.length} />
          </Block.Meta>
        )}
        <Block.Actions>
          <SectionToggle section={section} total={rows.length} />
        </Block.Actions>
      </Block.Header>
      <DataTable
        columns={createDeployColumns({ i18n, project })}
        data={section.rows}
        empty={
          deploys.isSuccess ? { title: <Trans>No deploys of this release yet</Trans> } : undefined
        }
        hideHeader={true}
        loadingRows={2}
        pending={deploys.isPending}
      />
    </Block.Root>
  );
};
