import { Trans } from "@lingui/react/macro";
import type { DataTableColumnDef } from "@openperf/deft";

import { Timestamp } from "@/components/timestamp";
import { CommitAuthor } from "@/features/source-control/components";
import { SHORT_SHA_LENGTH } from "@/features/source-control/constants";
import { getCommitTitle } from "@/features/source-control/libs";
import type { CodeCommit } from "@/libs/api";

export const createCommitColumns = (): DataTableColumnDef<CodeCommit>[] => [
  {
    id: "sha",
    header: () => <Trans>Commit</Trans>,
    cell: ({ row }) => (
      <span className="font-mono">{row.original.sha.slice(0, SHORT_SHA_LENGTH)}</span>
    ),
    meta: { area: "aside", tone: "icon", width: 64 },
  },
  {
    id: "message",
    header: () => <Trans>Message</Trans>,
    cell: ({ row }) => (
      <span className="truncate" title={row.original.message}>
        {getCommitTitle(row.original.message)}
      </span>
    ),
    meta: { kind: "title", weight: "regular" },
  },
  {
    id: "author",
    header: () => <Trans>Author</Trans>,
    cell: ({ row }) => <CommitAuthor commit={row.original} />,
    meta: { priority: "low", tone: "secondary", width: 160 },
  },
  {
    id: "committedAt",
    header: () => <Trans>Committed</Trans>,
    cell: ({ row }) =>
      row.original.committedAt && <Timestamp date={row.original.committedAt} display="relative" />,
    meta: { kind: "date", priority: "low", width: 88 },
  },
];
