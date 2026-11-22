import { TupleParam } from "@clickhouse/client";

import type { Predicate, ReleaseRef } from "./types";

export const buildReleaseRefFilter = (refs: readonly ReleaseRef[]): Predicate => ({
  sql: "(project_id, version) IN {releaseRefs:Array(Tuple(String, String))}",
  parameters: { releaseRefs: refs.map((ref) => new TupleParam([ref.projectId, ref.version])) },
});
