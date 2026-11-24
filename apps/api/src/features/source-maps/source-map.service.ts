import { BadRequestException, Inject, Injectable, Logger } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import {
  InvalidSourceMapError,
  parseSourceMap,
  type PreparedSourceMap,
  prepareSourceMap,
  saveSourceMaps,
} from "@openperf/server/ingest";
import type { Database } from "@openperf/server/postgres";
import type { S3Client } from "bun";

import { AuditService } from "../../common/audit";
import { buildApiError } from "../../common/http";
import { OBJECT_STORAGE } from "../../common/stores";
import { toSourceMapFile } from "./libs";
import type { UploadedSourceMap } from "./types";

interface ReleaseFiles {
  projectId: string;
  version: string;
}

interface UploadParams extends ReleaseFiles {
  files: AsyncIterable<UploadedSourceMap> | Iterable<UploadedSourceMap>;
  urlPrefix: string;
}

@Injectable()
export class SourceMapService {
  private readonly logger = new Logger(SourceMapService.name);

  constructor(
    @InjectDrizzle() private readonly database: Database,
    @Inject(OBJECT_STORAGE) private readonly storage: null | S3Client,
    private readonly auditLog: AuditService,
  ) {}

  private requireStorage() {
    if (!this.storage) {
      throw new BadRequestException(
        buildApiError(
          "STORAGE_NOT_CONFIGURED",
          "Source map storage is not configured on this server",
        ),
      );
    }

    return this.storage;
  }

  private prepare(params: UploadParams, upload: UploadedSourceMap): PreparedSourceMap {
    const file = toSourceMapFile({ urlPrefix: params.urlPrefix, filename: upload.filename });

    if (!file) {
      throw new BadRequestException(
        buildApiError("SOURCE_MAP_INVALID_EXTENSION", `${upload.filename} is not a .map file`),
      );
    }

    try {
      parseSourceMap(upload.content.toString("utf8"));
    } catch (error) {
      throw error instanceof InvalidSourceMapError
        ? new BadRequestException(
            buildApiError("SOURCE_MAP_INVALID", `${upload.filename} is not a source map`),
          )
        : error;
    }

    return prepareSourceMap({ projectId: params.projectId, file, content: upload.content });
  }

  private async writeAll(params: UploadParams, storage: S3Client) {
    const written: PreparedSourceMap[] = [];

    try {
      for await (const upload of params.files) {
        const prepared = this.prepare(params, upload);

        if (written.some((item) => item.file === prepared.file)) {
          throw new BadRequestException(
            buildApiError("SOURCE_MAP_DUPLICATE_UPLOAD", `${upload.filename} is uploaded twice`),
          );
        }

        await storage.write(prepared.storageKey, upload.content, { type: "application/json" });
        written.push(prepared);
      }

      if (written.length === 0) {
        throw new BadRequestException(
          buildApiError("SOURCE_MAP_FILES_REQUIRED", "Attach at least one .map file"),
        );
      }

      return written;
    } catch (error) {
      await this.deleteObjects(written.map((item) => item.storageKey));
      throw error;
    }
  }

  private async deleteObjects(storageKeys: readonly string[]) {
    const storage = this.requireStorage();

    (await Promise.allSettled(storageKeys.map((key) => storage.delete(key))))
      .filter((result): result is PromiseRejectedResult => result.status === "rejected")
      .forEach(({ reason }: { reason: unknown }) => {
        this.logger.warn({ err: reason }, "Could not delete a replaced source map");
      });
  }

  async upload(params: UploadParams) {
    const storage = this.requireStorage();

    const prepared = await this.writeAll(params, storage);

    const saved = await saveSourceMaps({
      database: this.database,
      prepared,
      projectId: params.projectId,
      version: params.version,
    }).catch(async (error: unknown) => {
      await this.deleteObjects(prepared.map((item) => item.storageKey));
      throw error;
    });

    await this.deleteObjects(saved.replaced);
    await this.auditLog.record({
      action: "source_map.uploaded",
      projectId: params.projectId,
      details: {
        version: params.version,
        files: saved.rows.map((row) => row.file),
        urlPrefix: params.urlPrefix,
      },
    });

    return saved.rows.toSorted((left, right) => left.file.localeCompare(right.file));
  }
}
