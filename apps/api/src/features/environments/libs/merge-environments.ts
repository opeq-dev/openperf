import { unique } from "radashi";

import type { EnvironmentList } from "../response";

interface MergeEnvironmentsParams {
  environments: readonly string[];
  hidden: readonly string[];
}

export const mergeEnvironments = ({
  environments,
  hidden,
}: MergeEnvironmentsParams): EnvironmentList => ({
  environments: unique(environments.filter((value) => value.length > 0))
    .filter((value) => !hidden.includes(value))
    .toSorted(),
  hidden: unique(hidden).toSorted(),
});
