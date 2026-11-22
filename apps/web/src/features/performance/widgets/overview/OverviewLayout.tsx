import { Trans, useLingui } from "@lingui/react/macro";
import { Breadcrumb } from "@openperf/deft";
import type { ReactNode } from "react";

import { PageHeader } from "@/components/page-header";
import { PageLayout } from "@/components/page-layout";
import type { PageQueryBuilder } from "@/libs/page-query";
import { PageTimeRangeSelect } from "@/widgets/page-filter-bar";
import { PageFilters } from "@/widgets/page-filters";

import { type PerformanceSectionId, performanceSections } from "../../constants";

interface OverviewLayoutProps {
  builder: PageQueryBuilder;
  children: ReactNode;
  section: PerformanceSectionId;
}

export const OverviewLayout = ({ builder, children, section }: OverviewLayoutProps) => {
  const { i18n } = useLingui();

  return (
    <PageLayout
      aside={
        <PageFilters builder={builder} projectTypes={performanceSections[section].projectTypes} />
      }
      header={
        <PageHeader actions={<PageTimeRangeSelect time={builder.time} />}>
          <Breadcrumb.Root>
            <Breadcrumb.Text>
              <Trans>Performance</Trans>
            </Breadcrumb.Text>
            <Breadcrumb.Separator />
            <Breadcrumb.Current>{i18n._(performanceSections[section].title)}</Breadcrumb.Current>
          </Breadcrumb.Root>
        </PageHeader>
      }
      toolbar={null}
    >
      {children}
    </PageLayout>
  );
};
