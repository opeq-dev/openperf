import { afterEach, describe, expect, it, vi } from "bun:test";
import { crc32, deflateSync } from "node:zlib";

import { Image } from "bun";

import { optimizeImage } from "./optimize-image";

afterEach(() => {
  vi.restoreAllMocks();
});

const buildChunk = (type: string, data: Buffer) => {
  const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, checksum]);
};

const buildPng = (width: number, height: number) => {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2], 8);
  const row = Buffer.alloc(1 + width * 3, 200);
  row[0] = 0;

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    buildChunk("IHDR", header),
    buildChunk("IDAT", deflateSync(Buffer.concat(Array.from({ length: height }, () => row)))),
    buildChunk("IEND", Buffer.alloc(0)),
  ]);
};

describe("optimizeImage", () => {
  it("should fit the image into 256 pixels and encode webp when the upload is larger", async () => {
    const image = await optimizeImage(buildPng(1024, 512));
    expect(await new Image(image).metadata()).toEqual({ width: 256, height: 128, format: "webp" });
  });

  it("should keep the original size when the upload is smaller than 256 pixels", async () => {
    const image = await optimizeImage(buildPng(64, 48));
    expect(await new Image(image).metadata()).toEqual({ width: 64, height: 48, format: "webp" });
  });

  it("should reject with the invalid image code when the upload is svg markup", async () => {
    await expect(
      optimizeImage(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')),
    ).rejects.toMatchObject({
      response: { code: "IMAGE_INVALID" },
    });
  });

  it("should rethrow unexpected image processing errors", async () => {
    vi.spyOn(Image.prototype, "buffer").mockRejectedValueOnce(new Error("encoder crashed"));

    await expect(optimizeImage(buildPng(64, 48))).rejects.toThrow("encoder crashed");
  });
});
