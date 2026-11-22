import { Trans, useLingui } from "@lingui/react/macro";
import { Block, DataTable } from "@openperf/deft";

import type { DomainEndpoint } from "@/libs/api";
import { formatNumber } from "@/libs/format";

import { getMaxShare } from "../../libs";
import { createEndpointColumns } from "./createEndpointColumns";

interface DomainEndpointsProps {
  endpoints: DomainEndpoint[];
}

export const DomainEndpoints = ({ endpoints }: DomainEndpointsProps) => {
  const { t, i18n } = useLingui();

  return endpoints.length > 0 ? (
    <Block.Root aria-label={t`Endpoints`}>
      <Block.Header>
        <Block.Title>
          <Trans>Endpoints</Trans>
        </Block.Title>
        <Block.Meta>{formatNumber(endpoints.length, i18n)}</Block.Meta>
      </Block.Header>
      <DataTable
        columns={createEndpointColumns({
          i18n,
          maxShare: getMaxShare(endpoints.map((endpoint) => endpoint.timeSpentShare)),
        })}
        data={endpoints}
        getRowId={(endpoint) => endpoint.description}
      />
    </Block.Root>
  ) : null;
};
