import { SOURCE_MAP_UPLOAD_MAX_FILE_BYTES } from "@openperf/shared/source-maps";

import { requestApi } from "../libs/api";
import { findSourceMaps, splitIntoBatches } from "../libs/source-maps";
import type { ApiOptions } from "../types";
import type { UploadedSourceMaps } from "./types";

export interface UploadSourceMapsParams extends ApiOptions {
  directory: string;
  projectId: string;
  release: string;
  urlPrefix?: string | undefined;
}

export const uploadSourceMaps = async (
  params: UploadSourceMapsParams,
): Promise<UploadedSourceMaps> => {
  const files = await findSourceMaps(params.directory);

  if (files.length === 0) {
    throw new Error(`No .map files found in ${params.directory}`);
  }

  const query = params.urlPrefix ? `?${new URLSearchParams({ urlPrefix: params.urlPrefix })}` : "";

  const uploaded = files.filter((file) => file.blob.size <= SOURCE_MAP_UPLOAD_MAX_FILE_BYTES);

  for (const batch of splitIntoBatches(uploaded)) {
    const form = new FormData();
    batch.forEach((file) => form.append("files", file.blob, file.path));

    await requestApi({
      ...params,
      method: "POST",
      path: `/api/v1/projects/${encodeURIComponent(params.projectId)}/releases/${encodeURIComponent(params.release)}/source-maps${query}`,
      body: form,
    });
  }

  return {
    skipped: files.filter((file) => file.blob.size > SOURCE_MAP_UPLOAD_MAX_FILE_BYTES),
    uploaded,
  };
};
