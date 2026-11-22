import { useLingui } from "@lingui/react/macro";
import { Property } from "@openperf/deft";
import { IconDatabase, IconServer } from "@tabler/icons-react";

import type { QueryDetail } from "@/libs/api";

import { DependencyMetrics } from "./DependencyMetrics";

interface QuerySidebarProps {
  detail: Pick<QueryDetail, "dbSystem" | "serverAddress" | "summary">;
}

export const QuerySidebar = ({ detail }: QuerySidebarProps) => {
  const { t } = useLingui();

  return (
    <>
      <Property.Section heading={t`Database`}>
        <Property.Root icon={<IconDatabase />}>
          {detail.dbSystem || t`Unknown system`}
        </Property.Root>
        {detail.serverAddress && (
          <Property.Root icon={<IconServer />}>{detail.serverAddress}</Property.Root>
        )}
      </Property.Section>

      <DependencyMetrics stats={detail.summary} />
    </>
  );
};
