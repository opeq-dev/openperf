import { describe, expect, it } from "vite-plus/test";

import { readNanos } from "./read-nanos";

describe("readNanos", () => {
  it.each([
    {
      label: "a decimal string",
      value: "1757635200123456789",
      expected: 1_757_635_200_123_456_789n,
    },
    { label: "a number", value: 1_000_000, expected: 1_000_000n },
    {
      label: "the largest unsigned 64-bit value",
      value: "18446744073709551615",
      expected: 0xff_ff_ff_ff_ff_ff_ff_ffn,
    },
  ])("should read $label", ({ value, expected }) => {
    expect(readNanos(value)).toBe(expected);
  });

  it.each([
    { label: "a missing value", value: undefined },
    { label: "a zero string", value: "0" },
    { label: "a negative number", value: -5 },
    { label: "a fractional number", value: 1.5 },
    { label: "non-numeric text", value: "soon" },
    { label: "more digits than a 64-bit value has", value: "1".repeat(21) },
  ])("should return null for $label", ({ value }) => {
    expect(readNanos(value)).toBeNull();
  });
});
