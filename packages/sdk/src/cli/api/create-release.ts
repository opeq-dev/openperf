import { requestApi } from "../libs/api";
import type { ApiOptions } from "../types";

export interface CreateReleaseParams extends ApiOptions {
  projectId: string;
  ref?: string | undefined;
  release: string;
}

export const createRelease = (params: CreateReleaseParams): Promise<void> => {
  return requestApi({
    ...params,
    method: "PUT",
    path: `/api/v1/releases/by-version/${encodeURIComponent(params.release)}/projects/${encodeURIComponent(params.projectId)}`,
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ref: params.ref }),
  });
};
