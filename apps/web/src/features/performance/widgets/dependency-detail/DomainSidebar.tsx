import { useLingui } from "@lingui/react/macro";
import { Property } from "@openperf/deft";
import { IconAlertTriangle, IconWorld } from "@tabler/icons-react";

import type { DomainGroup } from "@/libs/api";
import { formatPercent } from "@/libs/format";

import { DependencyMetrics } from "./DependencyMetrics";

interface DomainSidebarProps {
  summary: DomainGroup;
}

export const DomainSidebar = ({ summary }: DomainSidebarProps) => {
  const { t, i18n } = useLingui();

  return (
    <>
      <Property.Section heading={t`Properties`}>
        <Property.Root icon={<IconWorld />}>{summary.serverAddress}</Property.Root>
      </Property.Section>

      <DependencyMetrics stats={summary} />

      <Property.Section heading={t`Responses`}>
        <Property.Root icon={<IconAlertTriangle />}>
          4xx {formatPercent(summary.status4xxRate, i18n)}
        </Property.Root>
        <Property.Root icon={<IconAlertTriangle />}>
          5xx {formatPercent(summary.status5xxRate, i18n)}
        </Property.Root>
      </Property.Section>
    </>
  );
};
