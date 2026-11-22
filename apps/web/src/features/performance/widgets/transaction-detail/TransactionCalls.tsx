import { Trans, useLingui } from "@lingui/react/macro";
import { Block, DataTable } from "@openperf/deft";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import {
  performanceDomainsOptions,
  type PerformanceQueriesData,
  performanceQueriesOptions,
} from "@/libs/api";

import { buildDomainLink, buildQueryLink, getMaxShare } from "../../libs";
import { createCallColumns } from "./createCallColumns";

interface TransactionCallsProps {
  query: NonNullable<PerformanceQueriesData["query"]>;
}

export const TransactionCalls = ({ query }: TransactionCallsProps) => {
  const { t, i18n } = useLingui();
  const queries = useQuery(performanceQueriesOptions({ query }));
  const domains = useQuery(performanceDomainsOptions({ query }));
  const pending = queries.isPending || domains.isPending;
  const rows = [
    ...(queries.data?.data ?? []).map((row) => ({
      id: `query:${row.dbSystem}:${row.description}`,
      name: row.description,
      op: row.dbSystem,
      link: buildQueryLink({ description: row.description, dbSystem: row.dbSystem }),
      perTransaction: row.perTransaction,
      p95: row.p95,
      timeSpentShare: row.timeSpentShare,
    })),
    ...(domains.data?.data ?? []).map((row) => ({
      id: `domain:${row.serverAddress}`,
      name: row.serverAddress,
      op: "http",
      link: buildDomainLink(row.serverAddress),
      perTransaction: row.perTransaction,
      p95: row.p95,
      timeSpentShare: row.timeSpentShare,
    })),
  ].toSorted((left, right) => right.timeSpentShare - left.timeSpentShare);

  return pending || rows.length > 0 ? (
    <Block.Root aria-busy={pending} aria-label={t`Queries and calls`}>
      <Block.Header>
        <Block.Title>
          <Trans>Queries and calls</Trans>
        </Block.Title>
        {!pending && <Block.Meta>{rows.length}</Block.Meta>}
        <Block.Actions>
          <Link from="/$organizationSlug" to="/$organizationSlug/performance/backend/queries">
            <Trans>Open in Queries</Trans>
          </Link>
        </Block.Actions>
      </Block.Header>
      <DataTable
        columns={createCallColumns({
          i18n,
          maxShare: getMaxShare(rows.map((row) => row.timeSpentShare)),
        })}
        data={rows}
        link={(row) => ({ render: row.link })}
        loadingRows={5}
        pending={pending}
      />
    </Block.Root>
  ) : null;
};
