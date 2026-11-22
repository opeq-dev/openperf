import { useLingui } from "@lingui/react/macro";
import { getRouteApi } from "@tanstack/react-router";

import { transactionLists, type TransactionPlatform } from "../constants";
import { DetailFallback } from "../widgets";

const routes = {
  server: getRouteApi("/$organizationSlug/_app/performance/backend/transaction"),
  browser: getRouteApi("/$organizationSlug/_app/performance/frontend/transaction"),
};

interface TransactionPageFallbackProps {
  error: unknown;
  platform: TransactionPlatform;
}

export const TransactionPageFallback = ({ error, platform }: TransactionPageFallbackProps) => {
  const { t } = useLingui();
  const { name } = routes[platform].useSearch();

  return (
    <DetailFallback
      error={error}
      failedTitle={t`Could not load transaction`}
      list={transactionLists[platform]}
      missing={!name}
      notFound={{
        title: t`Transaction not found`,
        description: t`It recorded nothing on this platform.`,
      }}
    />
  );
};
