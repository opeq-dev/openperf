import { LRUCache } from "lru-cache";

import { logger } from "../../../platform/logging";
import {
  MAP_TTL_MS,
  MISSING_CAPACITY,
  MISSING_TTL_MS,
  PRESENCE_CAPACITY,
  PRESENCE_TTL_MS,
} from "./constants";
import { InvalidSourceMapError } from "./invalid-source-map-error";
import { loadSourceMap } from "./load-source-map";
import { OversizedSourceMapError } from "./oversized-source-map-error";
import type {
  CachedSourceMap,
  FindSourceMapsParams,
  IndexedSourceMap,
  RejectedSourceMap,
  ResolvedSourceMaps,
  SourceMapRow,
} from "./types";

interface SourceMapResolverParams {
  findSourceMaps: (params: FindSourceMapsParams) => Promise<SourceMapRow[]>;
  hasSourceMaps: (projectId: string) => Promise<boolean>;
  maxBytes: number;
  now?: () => number;
  readSourceMap: (storageKey: string) => Promise<string>;
}

const log = logger.child({ module: "source-map-resolver" });

const toKey = (params: Omit<FindSourceMapsParams, "files">, file: string) =>
  [params.projectId, params.version, file].join("\u0000");

export class SourceMapResolver {
  private readonly presence: LRUCache<string, Promise<boolean>>;
  private readonly missing: LRUCache<string, true>;
  private readonly rejected: LRUCache<string, RejectedSourceMap>;
  private readonly maps: LRUCache<string, CachedSourceMap>;
  private readonly loading = new Map<string, Promise<IndexedSourceMap | null>>();

  constructor(private readonly params: SourceMapResolverParams) {
    const clock = { perf: { now: params.now ?? Date.now }, ttlResolution: 0 };
    this.presence = new LRUCache({ max: PRESENCE_CAPACITY, ttl: PRESENCE_TTL_MS, ...clock });
    this.missing = new LRUCache({ max: MISSING_CAPACITY, ttl: MISSING_TTL_MS, ...clock });
    this.rejected = new LRUCache({
      max: MISSING_CAPACITY,
      ttl: MISSING_TTL_MS,
      noDeleteOnStaleGet: true,
      ...clock,
    });
    this.maps = new LRUCache({
      maxSize: params.maxBytes,
      ttl: MAP_TTL_MS,
      noDeleteOnStaleGet: true,
      ...clock,
    });
  }

  private async load(key: string, row: SourceMapRow | undefined) {
    if (!row) {
      this.maps.delete(key);
      this.rejected.delete(key);
      this.missing.set(key, true);
      return null;
    }

    const rejected = this.rejected.peek(key, { allowStale: true });

    if (rejected?.storageKey === row.storageKey) {
      this.rejected.set(key, rejected);
      return null;
    }

    const cached = this.maps.peek(key, { allowStale: true });

    if (cached?.storageKey === row.storageKey) {
      this.maps.set(key, cached, { size: cached.size });
      return cached;
    }

    try {
      const loaded = {
        ...loadSourceMap(await this.params.readSourceMap(row.storageKey), this.params.maxBytes),
        storageKey: row.storageKey,
      };

      if (loaded.size > this.params.maxBytes) {
        log.warn(
          { storageKey: row.storageKey, size: loaded.size, maxBytes: this.params.maxBytes },
          "A source map is larger than the cache and is read again for every batch: raise SOURCE_MAP_CACHE_BYTES",
        );
      }

      this.rejected.delete(key);
      this.maps.set(key, loaded, { size: loaded.size });

      return loaded;
    } catch (error) {
      if (error instanceof OversizedSourceMapError || error instanceof InvalidSourceMapError) {
        this.maps.delete(key);
        this.rejected.set(key, {
          isOversized: error instanceof OversizedSourceMapError,
          storageKey: row.storageKey,
        });
        log.warn(
          { storageKey: row.storageKey, err: error },
          "A source map is left unused until it is uploaded again: it is not a source map, or too large for SOURCE_MAP_CACHE_BYTES",
        );
      } else {
        log.warn({ storageKey: row.storageKey, err: error }, "Could not read a source map");
      }

      return null;
    }
  }

  private async findRows(params: FindSourceMapsParams) {
    try {
      return await this.params.findSourceMaps(params);
    } catch (error) {
      log.warn({ projectId: params.projectId, err: error }, "Could not look up source maps");
      return null;
    }
  }

  private async readPresence(projectId: string) {
    try {
      return await this.params.hasSourceMaps(projectId);
    } catch (error) {
      this.presence.delete(projectId);
      log.warn({ projectId, err: error }, "Could not check source maps");
      return false;
    }
  }

  private startLoading(params: FindSourceMapsParams) {
    const rows = this.findRows(params);

    for (const file of params.files) {
      const key = toKey(params, file);

      this.loading.set(
        key,
        rows
          .then((found) =>
            found
              ? this.load(
                  key,
                  found.find((row) => row.file === file),
                )
              : null,
          )
          .finally(() => this.loading.delete(key)),
      );
    }
  }

  hasSourceMaps(projectId: string) {
    const cached = this.presence.get(projectId);

    if (cached) {
      return cached;
    }

    const value = this.readPresence(projectId);

    this.presence.set(projectId, value);

    return value;
  }

  async resolve(params: FindSourceMapsParams): Promise<ResolvedSourceMaps> {
    const files = [...new Set(params.files)];

    const fresh = files.filter((file) => {
      const key = toKey(params, file);
      return (
        !this.maps.has(key) &&
        !this.loading.has(key) &&
        !this.missing.has(key) &&
        !this.rejected.has(key)
      );
    });

    if (fresh.length > 0) {
      this.startLoading({ ...params, files: fresh });
    }

    const resolved = await Promise.all(
      files.map(async (file) => {
        const key = toKey(params, file);
        return [file, this.maps.get(key) ?? (await this.loading.get(key)) ?? null] as const;
      }),
    );

    return {
      maps: new Map(
        resolved.filter((entry): entry is [string, IndexedSourceMap] => entry[1] !== null),
      ),
      oversized: new Set(
        files.filter((file) => this.rejected.get(toKey(params, file))?.isOversized === true),
      ),
    };
  }
}
