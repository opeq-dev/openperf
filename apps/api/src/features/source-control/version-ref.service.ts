import { Injectable } from "@nestjs/common";
import { Cache } from "@openperf/server/cache";
import { findReleaseRevision } from "@openperf/server/releases";
import { z } from "zod";

import { ClickhouseConnection } from "../../common/stores";
import { FOUND_VERSION_REF_TTL_MS, isGitRef, MISSING_VERSION_REF_TTL_MS } from "./libs";

interface ResolveParams {
  projectId: string;
  ref: null | string;
  version: string;
}

@Injectable()
export class VersionRefService {
  constructor(
    private readonly clickhouse: ClickhouseConnection,
    private readonly cache: Cache,
  ) {}

  async resolve(params: ResolveParams) {
    const ref =
      params.ref ??
      (await this.cache.remember({
        key: `code:version-ref:${params.projectId}:${params.version}`,
        schema: z.string().nullable(),
        ttlMs: FOUND_VERSION_REF_TTL_MS,
        missingTtlMs: MISSING_VERSION_REF_TTL_MS,
        load: () =>
          findReleaseRevision({
            clickhouse: this.clickhouse,
            projectId: params.projectId,
            version: params.version,
          }),
      }));

    return ref && isGitRef(ref) ? ref : null;
  }
}
