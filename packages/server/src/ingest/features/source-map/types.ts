import type { TraceMap } from "@jridgewell/trace-mapping";

export interface CachedSourceMap extends IndexedSourceMap {
  size: number;
  storageKey: string;
}

export interface FindSourceMapsParams {
  files: readonly string[];
  projectId: string;
  version: string;
}

export interface IndexedSourceMap {
  index: NameIndex;
  map: TraceMap;
}

export interface NameIndex {
  names: ReadonlyMap<string, number>;
  pairs: ReadonlySet<number>;
  sources: ReadonlyMap<string, number>;
}

export interface PreparedSourceMap {
  file: string;
  id: string;
  sha256: string;
  size: number;
  storageKey: string;
}

export interface RejectedSourceMap {
  isOversized: boolean;
  storageKey: string;
}

export interface ResolvedSourceMaps {
  maps: Map<string, IndexedSourceMap>;
  oversized: Set<string>;
}

export interface SourceMapRow {
  file: string;
  storageKey: string;
}
