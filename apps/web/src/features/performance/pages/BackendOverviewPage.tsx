import { useLingui } from "@lingui/react/macro";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import {
  type ComparedQueryGroup,
  type DomainGroup,
  performanceBackendOverviewOptions,
} from "@/libs/api";
import { usePageQuery } from "@/libs/page-query";
import { periodLabels } from "@/libs/time-window";

import { performanceDashboardQuery } from "../api";
import { MetricCard, PeriodCompare } from "../components";
import { performanceSections } from "../constants";
import { buildDomainLink, buildQueryLink, buildTransactionLink, getMaxShare } from "../libs";
import {
  createAvgChangeColumn,
  createChangeColumns,
  createSlowestDependencyColumns,
  createTimeShareColumns,
  MetricHero,
  OverviewLayout,
  OverviewMetrics,
  OverviewTable,
  TimeBreakdown,
} from "../widgets";

export const BackendOverviewPage = () => {
  const { i18n, t } = useLingui();
  const builder = usePageQuery(performanceDashboardQuery);
  const { data: overview } = useQuery({
    ...performanceBackendOverviewOptions({ query: builder.params }),
    placeholderData: keepPreviousData,
  });
  const labels = periodLabels[builder.time.custom ? "custom" : builder.time.range];
  const lists = performanceSections.backend.lists;
  const findProject = (projectId: string) => builder.projects.find((item) => item.id === projectId);

  return (
    <OverviewLayout builder={builder} section="backend">
      <OverviewMetrics
        hero={<MetricHero labels={labels} metric={overview?.latency} title={t`Latency p95`} />}
      >
        <MetricCard
          aside={<PeriodCompare labels={labels} metric={overview?.failures} />}
          metric={overview?.failures}
          title={t`Failure rate`}
        />
        <MetricCard
          aside={<PeriodCompare labels={labels} metric={overview?.apdex} />}
          metric={overview?.apdex}
          title="Apdex"
        />
        <MetricCard
          aside={<PeriodCompare labels={labels} metric={overview?.throughput} />}
          metric={overview?.throughput}
          title={t`Throughput`}
        />
      </OverviewMetrics>
      <OverviewTable
        columns={createChangeColumns({ i18n, project: findProject })}
        emptyMessage={t`No endpoint got noticeably slower, faster or started failing.`}
        getRowId={(row) => `${row.projectId}:${row.op}:${row.transaction}`}
        link={(row) => buildTransactionLink({ ...row, name: row.transaction })}
        rows={overview?.changes}
        title={t`Needs attention`}
        viewAll={{ to: lists.transactions.to }}
      />
      <TimeBreakdown changeHeader={i18n._(labels.compare)} rows={overview?.breakdown} />
      <OverviewTable
        columns={createTimeShareColumns({
          i18n,
          maxShare: getMaxShare((overview?.timeShare ?? []).map((row) => row.timeShare)),
          project: findProject,
        })}
        emptyMessage={t`No server transactions recorded.`}
        getRowId={(row) => `${row.projectId}:${row.op}:${row.transaction}`}
        link={(row) => buildTransactionLink({ ...row, name: row.transaction })}
        rows={overview?.timeShare}
        title={t`Biggest share of server time`}
        viewAll={{ to: lists.transactions.to }}
      />
      <OverviewTable
        columns={createSlowestDependencyColumns<ComparedQueryGroup>({
          change: createAvgChangeColumn({ header: i18n._(labels.compare), i18n }),
          code: true,
          getName: (row) => row.description,
          i18n,
          label: t`Query`,
          maxShare: getMaxShare((overview?.queries ?? []).map((row) => row.timeSpentShare)),
        })}
        emptyMessage={t`No database queries recorded.`}
        getRowId={(row) => `${row.dbSystem}:${row.description}`}
        link={buildQueryLink}
        rows={overview?.queries}
        title={t`Slowest database queries`}
        viewAll={{ to: lists.queries.to }}
      />
      <OverviewTable
        columns={createSlowestDependencyColumns<DomainGroup>({
          code: false,
          getName: (row) => row.serverAddress,
          i18n,
          label: t`Domain`,
          maxShare: getMaxShare((overview?.domains ?? []).map((row) => row.timeSpentShare)),
        })}
        emptyMessage={t`No outbound requests recorded.`}
        getRowId={(row) => row.serverAddress}
        link={(row) => buildDomainLink(row.serverAddress)}
        rows={overview?.domains}
        title={t`Slowest outbound services`}
        viewAll={{ to: lists.outbound.to }}
      />
    </OverviewLayout>
  );
};
