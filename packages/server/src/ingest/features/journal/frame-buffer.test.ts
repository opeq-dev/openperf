import { describe, expect, it } from "bun:test";

import { FRAME_BUFFER_BYTES, FRAME_BUFFER_KEEP_BYTES } from "./constants";
import { FrameBuffer } from "./frame-buffer";
import { readFrames } from "./read-frames";

interface WriteRowsParams {
  enqueuedAt: number;
  key?: Uint8Array | undefined;
  rows: readonly Record<string, unknown>[];
}

const writeRows = (buffer: FrameBuffer, { rows, enqueuedAt, key }: WriteRowsParams) =>
  buffer.write({
    count: rows.length,
    enqueuedAt,
    key,
    write: (emit) => rows.forEach((row) => emit(row)),
  });

const readRows = (buffer: FrameBuffer) =>
  readFrames(buffer.read(), Infinity).frames.map((frame) =>
    Buffer.from(frame.payload).toString().trimEnd().split("\n"),
  );

describe("FrameBuffer", () => {
  it("should write each request as a frame of JSON lines the reader accepts", () => {
    const buffer = new FrameBuffer();
    writeRows(buffer, { rows: [{ id: "1" }, { id: "2" }], enqueuedAt: 5 });
    writeRows(buffer, { rows: [{ id: "3" }], enqueuedAt: 7, key: new Uint8Array([1, 0, 0, 0, 2]) });
    const { frames, status } = readFrames(buffer.read(), Infinity);
    expect(status).toBe("end");
    expect(frames).toMatchObject([
      { rows: 2, enqueuedAt: 5, keyHigh: 0, keyLow: 0 },
      { rows: 1, enqueuedAt: 7, keyHigh: 1, keyLow: 2 },
    ]);
    expect(readRows(buffer)).toEqual([['{"id":"1"}', '{"id":"2"}'], ['{"id":"3"}']]);
  });

  it("should return the bytes of the rows it wrote", () => {
    const buffer = new FrameBuffer();
    expect(writeRows(buffer, { rows: [{ id: "日本語😀" }], enqueuedAt: 1 })).toBe(
      Buffer.byteLength('{"id":"日本語😀"}\n'),
    );
    expect(readRows(buffer)).toEqual([['{"id":"日本語😀"}']]);
  });

  it("should keep earlier frames when the rows outgrow its first size", () => {
    const buffer = new FrameBuffer();
    const body = "x".repeat(FRAME_BUFFER_BYTES / 4);
    writeRows(buffer, { rows: [{ id: "1" }], enqueuedAt: 1 });
    writeRows(buffer, { rows: Array.from({ length: 12 }, () => ({ body })), enqueuedAt: 2 });
    const rows = readRows(buffer);
    expect(rows[0]).toEqual(['{"id":"1"}']);
    expect(rows[1]).toEqual(Array.from({ length: 12 }, () => JSON.stringify({ body })));
  });

  it("should drop the frames written after the size it is cut back to", () => {
    const buffer = new FrameBuffer();
    writeRows(buffer, { rows: [{ id: "1" }], enqueuedAt: 1 });
    const kept = buffer.size;
    writeRows(buffer, { rows: [{ id: "2" }], enqueuedAt: 2 });
    buffer.truncate(kept);
    writeRows(buffer, { rows: [{ id: "3" }], enqueuedAt: 3 });
    expect(readRows(buffer)).toEqual([['{"id":"1"}'], ['{"id":"3"}']]);
  });

  it("should leave nothing written when a row cannot be serialized", () => {
    const buffer = new FrameBuffer();
    writeRows(buffer, { rows: [{ id: "1" }], enqueuedAt: 1 });
    expect(() => writeRows(buffer, { rows: [{ id: "2" }, { id: 3n }], enqueuedAt: 2 })).toThrow();
    expect(readRows(buffer)).toEqual([['{"id":"1"}']]);
  });

  it("should keep its grown size when cleared unless it outgrew what it may keep", () => {
    const buffer = new FrameBuffer();
    writeRows(buffer, { rows: [{ body: "x".repeat(FRAME_BUFFER_BYTES * 2) }], enqueuedAt: 1 });
    const grown = buffer.read().buffer.byteLength;
    buffer.clear();
    expect(buffer.read().buffer.byteLength).toBe(grown);
    buffer.clear(FRAME_BUFFER_BYTES);
    expect(buffer.read().buffer.byteLength).toBe(FRAME_BUFFER_BYTES);
  });

  it("should be empty and small again after it is cleared", () => {
    const buffer = new FrameBuffer();
    writeRows(buffer, { rows: [{ body: "x".repeat(FRAME_BUFFER_KEEP_BYTES) }], enqueuedAt: 1 });
    buffer.clear();
    expect(buffer.size).toBe(0);
    writeRows(buffer, { rows: [{ id: "1" }], enqueuedAt: 2 });
    expect(buffer.read().buffer.byteLength).toBe(FRAME_BUFFER_BYTES);
  });
});
