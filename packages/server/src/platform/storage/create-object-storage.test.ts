import { describe, expect, it } from "bun:test";

import { S3Client } from "bun";

import { createObjectStorage } from "./create-object-storage";

describe("createObjectStorage", () => {
  it("should sign requests for the configured bucket, endpoint, region and key", () => {
    const url = new URL(
      createObjectStorage({
        STORAGE_S3_BUCKET: "maps",
        STORAGE_S3_ENDPOINT: "http://storage.test:9000",
        STORAGE_S3_REGION: "eu-west-1",
        STORAGE_S3_ACCESS_KEY_ID: "AKID",
        STORAGE_S3_SECRET_ACCESS_KEY: "secret",
      })?.presign("a.map") ?? "",
    );

    expect(`${url.origin}${url.pathname}`).toBe("http://storage.test:9000/maps/a.map");
    expect(url.searchParams.get("X-Amz-Credential")).toMatch(/^AKID\/\d{8}\/eu-west-1\/s3\//u);
  });

  it("should leave everything but the bucket to the defaults of Bun", () => {
    expect(createObjectStorage({ STORAGE_S3_BUCKET: "maps" })).toBeInstanceOf(S3Client);
  });

  it("should store nothing without a bucket", () => {
    expect(createObjectStorage({})).toBeNull();
  });
});
