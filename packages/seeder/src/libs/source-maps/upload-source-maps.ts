import { prepareSourceMap, saveSourceMaps } from "@openperf/server/ingest";
import type { Database } from "@openperf/server/postgres";
import type { S3Client } from "bun";
import { unique } from "radashi";

import type { Scenario } from "../types";
import { buildSourceMap } from "./build-source-map";
import { SOURCE_MAP_URL_PREFIX } from "./constants";
import { getBundlePath } from "./get-bundle-path";

interface UploadSourceMapsParams {
  database: Database;
  projectId: string;
  scenario: Scenario;
  storage: Pick<S3Client, "delete" | "write">;
}

export const uploadSourceMaps = async (params: UploadSourceMapsParams): Promise<number> => {
  const versions = unique(params.scenario.releases.map((release) => release.version));

  await Promise.all(
    versions.map(async (version) => {
      const content = Buffer.from(buildSourceMap({ bundle: params.scenario.bundle, version }));

      const prepared = prepareSourceMap({
        projectId: params.projectId,
        file: `${SOURCE_MAP_URL_PREFIX}${getBundlePath(version)}`,
        content,
      });

      await params.storage.write(prepared.storageKey, content, { type: "application/json" });

      const saved = await saveSourceMaps({
        database: params.database,
        prepared: [prepared],
        projectId: params.projectId,
        version,
      }).catch(async (error: unknown) => {
        await params.storage.delete(prepared.storageKey);
        throw error;
      });

      await Promise.all(saved.replaced.map((key) => params.storage.delete(key)));
    }),
  );

  return versions.length;
};
