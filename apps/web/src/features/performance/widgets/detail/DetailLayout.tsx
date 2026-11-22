import { Trans } from "@lingui/react/macro";
import { Callout } from "@openperf/deft";
import type { ReactNode } from "react";

import { PageHeader } from "@/components/page-header";
import { PageLayout } from "@/components/page-layout";
import type { PageQueryBuilder } from "@/libs/page-query";
import { PageTimeRangeSelect } from "@/widgets/page-filter-bar";

import type { PerformanceList } from "../../constants";
import { DetailHeader } from "./DetailHeader";
import { DetailToolbar } from "./DetailToolbar";

interface DetailLayoutProps {
  actions?: ReactNode;
  aside: ReactNode;
  children: ReactNode;
  list: PerformanceList;
  missing: boolean;
  time: PageQueryBuilder["time"];
  title: string;
}

export const DetailLayout = ({
  actions,
  aside,
  children,
  list,
  missing,
  time,
  title,
}: DetailLayoutProps) => (
  <PageLayout
    aside={aside}
    header={
      <PageHeader actions={<PageTimeRangeSelect time={time} />}>
        <DetailHeader list={list} title={title} />
      </PageHeader>
    }
    toolbar={
      <DetailToolbar list={list} title={title}>
        {actions}
      </DetailToolbar>
    }
  >
    {missing && (
      <Callout.Root tone="warning">
        <Callout.Title>
          <Trans>No data in the selected range</Trans>
        </Callout.Title>
        <Trans>Showing the previously selected range.</Trans>
      </Callout.Root>
    )}
    {children}
  </PageLayout>
);
