import type { S3Client } from "bun";

import { SOURCE_MAP_PREFIX } from "./constants";

export const deleteProjectSourceMaps = async (
  storage: Pick<S3Client, "delete" | "list">,
  projectId: string,
) => {
  const prefix = `${SOURCE_MAP_PREFIX}/${projectId}/`;
  let continuationToken: string | undefined;

  do {
    const page = await storage.list({
      prefix,
      ...(continuationToken ? { continuationToken } : {}),
    });

    await Promise.all((page.contents ?? []).map((object) => storage.delete(object.key)));
    continuationToken = page.isTruncated ? page.nextContinuationToken : undefined;
  } while (continuationToken);
};
