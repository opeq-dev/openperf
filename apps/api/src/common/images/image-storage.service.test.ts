import { describe, expect, it, onTestFinished, spyOn } from "bun:test";

import { Logger, NotFoundException } from "@nestjs/common";
import { S3Client } from "bun";

import { ImageStorageService } from "./image-storage.service";

const images = new ImageStorageService(
  new S3Client({
    bucket: "images",
    endpoint: "http://127.0.0.1:1",
    accessKeyId: "test",
    secretAccessKey: "test",
  }),
);

describe("ImageStorageService", () => {
  it("should leave the old images in place and warn when the storage can't list them", async () => {
    const warn = spyOn(Logger.prototype, "warn").mockImplementation(() => undefined);
    onTestFinished(() => warn.mockRestore());

    expect(await images.deleteAll({ prefix: "users/u1/" })).toBeUndefined();
    expect(warn).toHaveBeenCalledWith(
      expect.objectContaining({ prefix: "users/u1/" }),
      "Could not delete the images",
    );
  });

  it("should pass on a storage failure other than a missing image", async () => {
    const error = await images
      .read({ prefix: "users/u1/", version: "v1" })
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(Error);
    expect(error).not.toBeInstanceOf(NotFoundException);
  });
});
