import { describe, expect, it } from "bun:test";

import { Reader, Writer } from "protobufjs";

import { DEFAULT_OTLP_LIMITS } from "./constants";
import { createOtlpBudget } from "./create-otlp-budget";
import { OversizedOtlpBodyError } from "./oversized-otlp-body";
import { readAnyValue } from "./read-any-value";

const read = (writer: Writer) => {
  const bytes = writer.finish();
  return readAnyValue(
    Reader.create(Writer.create().bytes(bytes).finish()),
    createOtlpBudget(DEFAULT_OTLP_LIMITS),
  );
};

describe("readAnyValue", () => {
  it.each(["42", "-42", "9007199254740991", "-9007199254740991"])(
    "should read the safe integer %s as a number",
    (value) => {
      expect(
        read(
          Writer.create()
            .uint32(3 << 3)
            .int64(value),
        ),
      ).toEqual({ intValue: Number(value) });
    },
  );

  it.each(["9007199254740993", "-9007199254740993", "9223372036854775807", "-9223372036854775808"])(
    "should keep the unsafe integer %s exact as a string",
    (value) => {
      expect(
        read(
          Writer.create()
            .uint32(3 << 3)
            .int64(value),
        ),
      ).toEqual({ stringValue: value });
    },
  );

  it("should read a key-value list", () => {
    const entry = Writer.create()
      .uint32((1 << 3) | 2)
      .string("flag")
      .uint32((2 << 3) | 2)
      .bytes(
        Writer.create()
          .uint32(2 << 3)
          .bool(true)
          .finish(),
      )
      .finish();
    expect(
      read(
        Writer.create()
          .uint32((6 << 3) | 2)
          .bytes(
            Writer.create()
              .uint32((1 << 3) | 2)
              .bytes(entry)
              .finish(),
          ),
      ),
    ).toEqual({ kvlistValue: { values: [{ key: "flag", value: { boolValue: true } }] } });
  });

  it("should skip unknown fields", () => {
    expect(
      read(
        Writer.create()
          .uint32((15 << 3) | 2)
          .string("future")
          .uint32((1 << 3) | 2)
          .string("known"),
      ),
    ).toEqual({ stringValue: "known" });
  });

  it("should reject an array nested past the maximum depth", () => {
    let inner = Writer.create()
      .uint32((1 << 3) | 2)
      .string("leaf")
      .finish();

    for (let level = 0; level < 35; level += 1) {
      const arrayValue = Writer.create()
        .uint32((1 << 3) | 2)
        .bytes(inner)
        .finish();
      inner = Writer.create()
        .uint32((5 << 3) | 2)
        .bytes(arrayValue)
        .finish();
    }

    expect(() =>
      readAnyValue(
        Reader.create(Writer.create().bytes(inner).finish()),
        createOtlpBudget(DEFAULT_OTLP_LIMITS),
      ),
    ).toThrow(OversizedOtlpBodyError);
  });
});
