import { isPlainObject } from "radashi";
import { z } from "zod";

import type { Cache } from "../../../cache";
import type { QueryParameters, Row } from "../../clickhouse-connection";
import type { ReadRows } from "../../types";
import { buildCacheKey } from "./build-cache-key";
import { getEffectiveWindow } from "./get-effective-window";
import type { EffectiveWindow, QueryWindow, WindowMode } from "./types";

const rowsSchema = z.custom<Row[]>(
  (value) => Array.isArray(value) && value.every((row) => isPlainObject(row)),
);

const toTagKey = (tag: string) => `read:tag:${tag}`;

const toProjectTags = (projectIds: readonly string[]) =>
  projectIds.map((projectId) => `project:${projectId}`);

interface CreateReaderParams {
  projectIds: readonly string[];
  window: EffectiveWindow;
}

interface ReadCacheParams {
  cache: Pick<Cache, "bumpVersions" | "readVersions" | "remember">;
  clickhouse: { read: ReadRows };
  now?: () => Date;
}

interface ReadParams {
  parameters?: QueryParameters | undefined;
  projectIds: readonly string[];
  sql: string;
  tags?: readonly string[] | undefined;
  window: EffectiveWindow;
}

interface ResolveWindowParams extends QueryWindow {
  mode?: undefined | WindowMode;
}

export class ReadCache {
  constructor(private readonly params: ReadCacheParams) {}

  resolveWindow({ from, to, mode }: ResolveWindowParams): EffectiveWindow {
    return getEffectiveWindow({ from, to, mode, now: this.params.now?.() ?? new Date() });
  }

  createReader({ projectIds, window }: CreateReaderParams): ReadRows {
    return (sql: string, parameters?: QueryParameters) =>
      this.read({ sql, parameters, projectIds, window });
  }

  async read({ sql, parameters, projectIds, tags = [], window }: ReadParams): Promise<Row[]> {
    const bound: QueryParameters = { ...parameters, from: window.from, to: window.to };
    const versionTags = [...toProjectTags(projectIds), ...tags];

    const versions =
      versionTags.length > 0
        ? await this.params.cache.readVersions(versionTags.map((tag) => toTagKey(tag)))
        : [];
    const load = () => this.params.clickhouse.read(sql, bound);

    if (!versions) {
      return load();
    }

    return this.params.cache.remember({
      key: buildCacheKey({ sql, parameters: bound, versions }),
      schema: rowsSchema,
      ttlMs: window.ttlMs,
      load,
    });
  }

  async invalidate(tags: readonly string[]) {
    await this.params.cache.bumpVersions(tags.map((tag) => toTagKey(tag)));
  }

  async invalidateProjects(projectIds: readonly string[]) {
    await this.invalidate(toProjectTags(projectIds));
  }
}
