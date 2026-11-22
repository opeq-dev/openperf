import { DataTable, type DataTableEmpty } from "@openperf/deft";

import type { CodeCommit } from "@/libs/api";

import { createCommitColumns } from "./createCommitColumns";

interface ReleaseCommitTableProps {
  commits: CodeCommit[];
  empty: DataTableEmpty;
  loading: boolean;
}

export const ReleaseCommitTable = ({ commits, empty, loading }: ReleaseCommitTableProps) => (
  <DataTable
    columns={createCommitColumns()}
    data={commits}
    empty={empty}
    getRowId={(commit) => commit.sha}
    hideHeader={true}
    link={(commit) => ({ href: commit.url, rel: "noreferrer", target: "_blank" })}
    loadingRows={3}
    pending={loading}
  />
);
