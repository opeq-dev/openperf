import { Plural, Trans, useLingui } from "@lingui/react/macro";
import { Block, DataTable } from "@openperf/deft";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useIntersectionObserver } from "usehooks-ts";

import { SectionToggle } from "@/components/section-toggle";
import { buildErrorLink } from "@/features/errors/libs";
import { createErrorListColumns } from "@/features/errors/widgets";
import { useSectionRows } from "@/hooks";
import {
  type ProjectSummary,
  type ReleaseDetail,
  releaseFindIssuesInfiniteOptions,
  SECTION_ROW_LIMIT,
} from "@/libs/api";
import { getInfiniteRows, offsetPaging } from "@/libs/react-query";

import { RELEASE_ISSUES_PAGE_SIZE } from "../../constants";

interface ReleaseNewIssuesProps {
  project: (projectId: string) => ProjectSummary | undefined;
  release: Pick<ReleaseDetail, "id">;
}

export const ReleaseNewIssues = ({ release, project }: ReleaseNewIssuesProps) => {
  const { t, i18n } = useLingui();
  const issues = useInfiniteQuery({
    ...releaseFindIssuesInfiniteOptions({
      path: { id: release.id },
      query: { limit: RELEASE_ISSUES_PAGE_SIZE },
    }),
    ...offsetPaging,
  });
  const page = getInfiniteRows(issues);
  const section = useSectionRows(page.rows, SECTION_ROW_LIMIT);
  const { ref } = useIntersectionObserver({
    rootMargin: "0px 0px 240px 0px",
    onChange: (visible) => {
      if (visible) {
        page.loadMore();
      }
    },
  });

  return (
    <Block.Root aria-label={t`New errors`}>
      <Block.Header>
        <Block.Title>
          <Trans>New errors</Trans>
        </Block.Title>
        {issues.data && (
          <Block.Meta>
            <Plural one="# error" other="# errors" value={page.total} />
          </Block.Meta>
        )}
        <Block.Actions>
          <SectionToggle section={section} total={page.total} />
        </Block.Actions>
      </Block.Header>
      <DataTable
        columns={createErrorListColumns({ i18n, project })}
        data={section.rows}
        empty={
          issues.isSuccess
            ? { title: <Trans>This release introduced no new errors</Trans> }
            : undefined
        }
        hideHeader={true}
        link={(error) => ({ render: buildErrorLink(error.id) })}
        loadingRows={3}
        pending={issues.isPending}
      />
      {section.expanded && <div ref={ref} />}
    </Block.Root>
  );
};
