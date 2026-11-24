import { describe, expect, it } from "bun:test";

import {
  SOURCE_MAP_UPLOAD_MAX_BYTES,
  SOURCE_MAP_UPLOAD_MAX_FILES,
} from "@openperf/shared/source-maps";

import { splitIntoBatches } from "./split-into-batches";

describe("splitIntoBatches", () => {
  it.each([
    {
      behavior: "keep files together when they fit the byte limit exactly",
      sizes: [SOURCE_MAP_UPLOAD_MAX_BYTES - 10, 10],
      batches: [[SOURCE_MAP_UPLOAD_MAX_BYTES - 10, 10]],
    },
    {
      behavior: "start a new batch when the next file would exceed the byte limit",
      sizes: [SOURCE_MAP_UPLOAD_MAX_BYTES - 10, 11, 5],
      batches: [[SOURCE_MAP_UPLOAD_MAX_BYTES - 10], [11, 5]],
    },
    {
      behavior: "start a new batch when the current one reaches the file limit",
      sizes: Array.from({ length: SOURCE_MAP_UPLOAD_MAX_FILES + 1 }, () => 1),
      batches: [Array.from({ length: SOURCE_MAP_UPLOAD_MAX_FILES }, () => 1), [1]],
    },
    {
      behavior: "send a file larger than the byte limit in a batch of its own",
      sizes: [1, SOURCE_MAP_UPLOAD_MAX_BYTES + 1, 1],
      batches: [[1], [SOURCE_MAP_UPLOAD_MAX_BYTES + 1], [1]],
    },
  ])("should $behavior", ({ sizes, batches }) => {
    expect(
      splitIntoBatches(
        sizes.map((size, index) => ({ path: `${index}.js.map`, blob: { size } })),
      ).map((batch) => batch.map((file) => file.blob.size)),
    ).toEqual(batches.map((batch) => [...batch]));
  });
});
