import { Reader, Writer } from "protobufjs";
import { describe, expect, it } from "vite-plus/test";

import { readAnyValue } from "./read-any-value";

const read = (writer: Writer) => {
  const bytes = writer.finish();
  return readAnyValue(Reader.create(bytes), bytes.length);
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
});
