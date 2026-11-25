import { describe, expect, it } from "bun:test";

import { BodyTooLargeError } from "./body-too-large-error";
import { decompressBody } from "./decompress-body";
import { MalformedContentEncodingError } from "./malformed-content-encoding-error";
import { UnsupportedContentEncodingError } from "./unsupported-content-encoding-error";

const decompress = (body: BodyInit, encoding: null | string = "gzip") =>
  decompressBody(
    new Request("http://localhost/v1/logs", {
      method: "POST",
      body,
      headers: encoding === null ? {} : { "content-encoding": encoding },
    }),
    1024,
  );

const filled = (size: number) => new Uint8Array(size).fill(97);

describe("decompressBody", () => {
  it("should pass an uncompressed body through untouched", async () => {
    expect(await decompress(filled(10), null)).toEqual(filled(10));
  });

  it("should read a request without a body as empty", async () => {
    expect(
      await decompressBody(new Request("http://localhost/v1/logs", { method: "POST" }), 1024),
    ).toEqual(new Uint8Array());
  });

  it("should undo a gzip body up to exactly the limit", async () => {
    expect(await decompress(Bun.gzipSync(filled(1024)))).toEqual(filled(1024));
  });

  it.each(["br", "deflate"])("should refuse %s since otlp only requires gzip", async (encoding) => {
    await expect(decompress(filled(1), encoding)).rejects.toBeInstanceOf(
      UnsupportedContentEncodingError,
    );
  });

  it("should stop decoding a gzip body once it inflates past the limit", async () => {
    await expect(decompress(Bun.gzipSync(filled(64 * 1024)))).rejects.toBeInstanceOf(
      BodyTooLargeError,
    );
  });

  it.each([
    { name: "damaged", body: new Uint8Array([1, 2, 3]) },
    { name: "truncated", body: Bun.gzipSync(filled(100)).slice(0, -4) },
  ])("should reject a $name gzip body as malformed", async ({ body }) => {
    await expect(decompress(body)).rejects.toBeInstanceOf(MalformedContentEncodingError);
  });

  it("should read an uncompressed body with a matching content length", async () => {
    const request = new Request("http://localhost/v1/logs", {
      method: "POST",
      body: filled(256),
      headers: { "content-length": "256" },
    });
    expect(await decompressBody(request, 1024)).toEqual(filled(256));
  });

  it("should reject a body whose content length exceeds the limit before reading it", async () => {
    let reads = 0;
    const body = new ReadableStream<Uint8Array>(
      {
        pull(controller) {
          reads += 1;
          controller.enqueue(filled(16));
        },
      },
      { highWaterMark: 0 },
    );
    const request = new Request("http://localhost/v1/logs", {
      method: "POST",
      body,
      headers: { "content-length": "2048" },
    });
    await expect(decompressBody(request, 1024)).rejects.toBeInstanceOf(BodyTooLargeError);
    expect(reads).toBe(0);
  });

  it("should reject a body that is larger than the content length it claimed", async () => {
    const request = new Request("http://localhost/v1/logs", {
      method: "POST",
      body: filled(2048),
      headers: { "content-length": "256" },
    });
    await expect(decompressBody(request, 1024)).rejects.toBeInstanceOf(BodyTooLargeError);
  });

  it("should stop reading an uncompressed body once it passes the limit", async () => {
    let cancelled = false;
    let reads = 0;
    const body = new ReadableStream<Uint8Array>(
      {
        pull(controller) {
          reads += 1;
          controller.enqueue(new Uint8Array(256));
        },
        cancel() {
          cancelled = true;
        },
      },
      { highWaterMark: 0 },
    );
    await expect(decompress(body, null)).rejects.toBeInstanceOf(BodyTooLargeError);
    expect(cancelled).toBe(true);
    expect(reads).toBeLessThanOrEqual(6);
  });
});
