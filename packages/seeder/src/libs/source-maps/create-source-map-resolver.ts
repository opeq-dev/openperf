import { findSourceMaps, hasSourceMaps, SourceMapResolver } from "@openperf/server/ingest";
import type { Database } from "@openperf/server/postgres";
import type { S3Client } from "bun";

import { SOURCE_MAP_CACHE_BYTES } from "./constants";

interface CreateSourceMapResolverParams {
  database: Database;
  storage: Pick<S3Client, "file">;
}

export const createSourceMapResolver = ({ database, storage }: CreateSourceMapResolverParams) =>
  new SourceMapResolver({
    hasSourceMaps: (projectId) => hasSourceMaps(database, projectId),
    findSourceMaps: (query) => findSourceMaps(database, query),
    readSourceMap: (storageKey) => storage.file(storageKey).text(),
    maxBytes: SOURCE_MAP_CACHE_BYTES,
  });
