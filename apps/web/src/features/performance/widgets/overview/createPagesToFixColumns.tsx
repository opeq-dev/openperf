import type { I18n } from "@lingui/core";
import { Trans } from "@lingui/react/macro";
import type { DataTableColumnDef } from "@openperf/deft";

import type { PageToFix } from "@/libs/api";

import { HealthLabel } from "../../components";
import { createPageColumns } from "./createPageColumns";

const FIX_COLUMNS = ["page", "health", "lcp", "inp", "cls", "pageViews"];

export const createPagesToFixColumns = (i18n: I18n): DataTableColumnDef<PageToFix>[] => {
  const columns: DataTableColumnDef<PageToFix>[] = [
    ...createPageColumns<PageToFix>(i18n),
    {
      id: "health",
      header: () => <Trans>Status</Trans>,
      cell: ({ row }) => <HealthLabel health={row.original.health} />,
      meta: { width: 120 },
    },
  ];

  return FIX_COLUMNS.flatMap((id) => columns.filter((column) => column.id === id));
};
