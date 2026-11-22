import { useLingui } from "@lingui/react/macro";
import { Breadcrumb } from "@openperf/deft";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useIntersectionObserver } from "usehooks-ts";

import { PageHeader } from "@/components/page-header";
import { PageLayout } from "@/components/page-layout";
import type { PageQueryBuilder } from "@/libs/page-query";
import { PageFilterBar, PageTimeRangeSelect } from "@/widgets/page-filter-bar";
import { PageFilters } from "@/widgets/page-filters";

import {
  type PerformanceList,
  type PerformanceSectionId,
  performanceSections,
} from "../../constants";

interface PerformanceListLayoutProps {
  builder: PageQueryBuilder;
  children: ReactNode;
  list: PerformanceList;
  onLoadMore: () => void;
  section: PerformanceSectionId;
}

export const PerformanceListLayout = ({
  builder,
  children,
  list,
  onLoadMore,
  section,
}: PerformanceListLayoutProps) => {
  const { i18n } = useLingui();
  const { ref } = useIntersectionObserver({
    rootMargin: "0px 0px 240px 0px",
    onChange: (visible) => {
      if (visible) {
        onLoadMore();
      }
    },
  });

  return (
    <PageLayout
      aside={
        <PageFilters builder={builder} projectTypes={performanceSections[section].projectTypes} />
      }
      header={
        <PageHeader actions={<PageTimeRangeSelect time={builder.time} />}>
          <Breadcrumb.Root>
            <Breadcrumb.Item
              render={<Link from="/$organizationSlug" to={performanceSections[section].to} />}
            >
              {i18n._(performanceSections[section].title)}
            </Breadcrumb.Item>
            <Breadcrumb.Separator />
            <Breadcrumb.Current>{i18n._(list.label)}</Breadcrumb.Current>
          </Breadcrumb.Root>
        </PageHeader>
      }
      toolbar={null}
    >
      <div className="flex flex-col gap-3">
        <PageFilterBar builder={builder} />
        {children}
        <div ref={ref} />
      </div>
    </PageLayout>
  );
};
