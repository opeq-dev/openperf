import { useLingui } from "@lingui/react/macro";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { type BrowserPage, performanceFrontendOverviewOptions } from "@/libs/api";
import { usePageQuery } from "@/libs/page-query";
import { periodLabels } from "@/libs/time-window";

import { performanceDashboardQuery } from "../api";
import { MetricCard, PeriodCompare } from "../components";
import { PAGE_LOAD_OP, performanceSections, SCORE_TICKS } from "../constants";
import { buildTransactionLink } from "../libs";
import {
  createPageColumns,
  createPagesToFixColumns,
  MetricHero,
  OverviewLayout,
  OverviewMetrics,
  OverviewTable,
  VitalTiles,
} from "../widgets";

const buildPageLink = (page: BrowserPage) =>
  buildTransactionLink({ name: page.transaction, platform: "browser", op: PAGE_LOAD_OP });

export const FrontendOverviewPage = () => {
  const { i18n, t } = useLingui();
  const builder = usePageQuery(performanceDashboardQuery);
  const { data: overview } = useQuery({
    ...performanceFrontendOverviewOptions({ query: builder.params }),
    placeholderData: keepPreviousData,
  });
  const labels = periodLabels[builder.time.custom ? "custom" : builder.time.range];
  const viewAll = { to: performanceSections.frontend.lists.pageloads.to };

  return (
    <OverviewLayout builder={builder} section="frontend">
      <OverviewMetrics
        hero={
          <MetricHero
            aside={<VitalTiles vitals={overview?.vitals} />}
            labels={labels}
            metric={overview?.score}
            title={t`Web vitals score`}
            yDomain={[0, 100]}
            yTicks={SCORE_TICKS}
          />
        }
      >
        <MetricCard
          aside={<PeriodCompare labels={labels} metric={overview?.pageLoad} />}
          metric={overview?.pageLoad}
          title={t`Page load p75`}
        />
        <MetricCard
          aside={<PeriodCompare labels={labels} metric={overview?.failures} />}
          metric={overview?.failures}
          title={t`Failed requests`}
        />
        <MetricCard
          aside={<PeriodCompare labels={labels} metric={overview?.users} />}
          metric={overview?.users}
          title={t`Users`}
        />
      </OverviewMetrics>
      <OverviewTable
        columns={createPagesToFixColumns(i18n)}
        emptyMessage={t`Every page meets the web vitals targets.`}
        getRowId={(row) => row.transaction}
        link={buildPageLink}
        rows={overview?.pagesToFix}
        title={t`Pages to fix`}
        viewAll={viewAll}
      />
      <OverviewTable
        columns={createPageColumns<BrowserPage>(i18n)}
        emptyMessage={t`No page loads recorded.`}
        getRowId={(row) => row.transaction}
        link={buildPageLink}
        rows={overview?.pages}
        title={t`All pages`}
        viewAll={viewAll}
      />
    </OverviewLayout>
  );
};
