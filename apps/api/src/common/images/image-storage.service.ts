import { randomUUID } from "node:crypto";

import { BadRequestException, Inject, Injectable, Logger, NotFoundException } from "@nestjs/common";
import type { S3Client } from "bun";

import { buildApiError } from "../http";
import { OBJECT_STORAGE } from "../stores";
import { optimizeImage } from "./libs";

interface DeleteAllParams {
  keep?: string;
  prefix: string;
}

interface ReadParams {
  prefix: string;
  version: string;
}

interface WriteParams {
  prefix: string;
  readImage: () => Promise<Buffer>;
}

@Injectable()
export class ImageStorageService {
  private readonly logger = new Logger(ImageStorageService.name);

  constructor(@Inject(OBJECT_STORAGE) private readonly storage: null | S3Client) {}

  private requireStorage() {
    if (!this.storage) {
      throw new BadRequestException(
        buildApiError("STORAGE_NOT_CONFIGURED", "File storage is not configured on this server"),
      );
    }

    return this.storage;
  }

  async write(params: WriteParams) {
    const storage = this.requireStorage();
    const content = await optimizeImage(await params.readImage());
    const version = randomUUID();
    await storage.write(`${params.prefix}${version}`, content, { type: "image/webp" });
    return version;
  }

  async deleteAll(params: DeleteAllParams) {
    const { storage } = this;

    if (!storage) {
      return;
    }

    try {
      const page = await storage.list({ prefix: params.prefix });
      await Promise.all(
        (page.contents ?? [])
          .filter((object) => object.key.slice(params.prefix.length) !== params.keep)
          .map((object) => storage.delete(object.key)),
      );
    } catch (error) {
      this.logger.warn(
        { prefix: params.prefix, err: error },
        "Could not delete the replaced images",
      );
    }
  }

  async read(params: ReadParams) {
    const file = this.requireStorage().file(`${params.prefix}${params.version}`);

    try {
      return Buffer.from(await file.arrayBuffer());
    } catch (error) {
      if (error instanceof Error && "code" in error && error.code === "NoSuchKey") {
        throw new NotFoundException(buildApiError("IMAGE_NOT_FOUND", "Image not found"));
      }

      throw error;
    }
  }
}
