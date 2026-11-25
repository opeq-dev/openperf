import { describe, expect, it } from "bun:test";

import { Reader } from "protobufjs";

import { readFixed64 } from "./read-fixed64";

const bytes = Uint8Array.from([0xff, 0x15, 0x81, 0xe9, 0x7d, 0xf4, 0x10, 0x22, 0x11, 0x07]);

describe("readFixed64", () => {
  it.each([
    { label: "a buffer", source: Buffer.from(bytes) },
    { label: "a plain byte array", source: bytes },
  ])("should read a little-endian unsigned 64-bit value from $label", ({ source }) => {
    const reader = Reader.create(source);
    reader.skip(1);
    expect(readFixed64(reader)).toBe(1_234_567_890_123_456_789n);
    expect(reader.pos).toBe(9);
  });

  it("should read the largest unsigned 64-bit value", () => {
    expect(readFixed64(Reader.create(Buffer.alloc(8, 0xff)))).toBe(0xff_ff_ff_ff_ff_ff_ff_ffn);
  });

  it("should reject a value that runs past the end of the body", () => {
    expect(() => readFixed64(Reader.create(Buffer.alloc(7)))).toThrow(RangeError);
  });
});
