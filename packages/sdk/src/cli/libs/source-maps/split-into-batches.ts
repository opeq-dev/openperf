import {
  SOURCE_MAP_UPLOAD_MAX_BYTES,
  SOURCE_MAP_UPLOAD_MAX_FILES,
} from "@openperf/shared/source-maps";

export const splitIntoBatches = <T extends { blob: Pick<Blob, "size"> }>(
  files: readonly T[],
): T[][] => {
  return files.reduce<T[][]>((batches, file) => {
    const last = batches.at(-1);

    if (
      last &&
      last.length < SOURCE_MAP_UPLOAD_MAX_FILES &&
      last.reduce((bytes, item) => bytes + item.blob.size, file.blob.size) <=
        SOURCE_MAP_UPLOAD_MAX_BYTES
    ) {
      last.push(file);
    } else {
      batches.push([file]);
    }

    return batches;
  }, []);
};
