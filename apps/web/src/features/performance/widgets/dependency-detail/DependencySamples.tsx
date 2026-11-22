import { Trans, useLingui } from "@lingui/react/macro";
import { Block, DataTable } from "@openperf/deft";

import { buildTraceLink } from "@/features/traces/libs";
import type { DependencySample } from "@/libs/api";
import { useOrganization } from "@/providers/organization-provider";
import { useDateTimeOptions } from "@/providers/preferences-provider";

import { createSampleColumns } from "./createSampleColumns";

interface DependencySamplesProps {
  samples: DependencySample[];
}

export const DependencySamples = ({ samples }: DependencySamplesProps) => {
  const { t, i18n } = useLingui();
  const dateTime = useDateTimeOptions();
  const { projects } = useOrganization();

  return samples.length > 0 ? (
    <Block.Root aria-label={t`Samples`}>
      <Block.Header>
        <Block.Title>
          <Trans>Samples</Trans>
        </Block.Title>
      </Block.Header>
      <DataTable
        columns={createSampleColumns({
          dateTime,
          i18n,
          project: (projectId) => projects.find((item) => item.id === projectId),
        })}
        data={samples}
        getRowId={(sample) => sample.spanId}
        hideHeader={true}
        link={(sample) => ({
          render: buildTraceLink({ spanId: sample.spanId, traceId: sample.traceId }),
        })}
      />
    </Block.Root>
  ) : null;
};
