import type { S3Client } from "bun";

export const deleteObjects = async (storage: Pick<S3Client, "delete" | "list">, prefix: string) => {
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
