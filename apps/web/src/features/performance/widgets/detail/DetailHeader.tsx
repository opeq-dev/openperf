import { useLingui } from "@lingui/react/macro";
import { Breadcrumb } from "@openperf/deft";
import { Link } from "@tanstack/react-router";

import type { PerformanceList } from "../../constants";

interface DetailHeaderProps {
  list: PerformanceList;
  title: string;
}

export const DetailHeader = ({ list, title }: DetailHeaderProps) => {
  const { i18n } = useLingui();

  return (
    <Breadcrumb.Root>
      <Breadcrumb.Item render={<Link from="/$organizationSlug" to={list.to} />}>
        {i18n._(list.label)}
      </Breadcrumb.Item>
      <Breadcrumb.Separator />
      <Breadcrumb.Current title={title}>{title}</Breadcrumb.Current>
    </Breadcrumb.Root>
  );
};
