import type { ReleaseFindAllData } from "@/libs/api";

interface ToReleasesQueryParams {
  from: string;
  projectIds: string[] | undefined;
  to: string;
}

export const toReleasesQuery = (
  params: ToReleasesQueryParams,
): NonNullable<ReleaseFindAllData["query"]> => ({ ...params, limit: 200 });
