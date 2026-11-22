import { describe, expect, it } from "vite-plus/test";

import { readId } from "./read-id";

const traceHex = "5b8efff798038103d269b633813fc60c";

describe("readId", () => {
  it.each([
    { label: "hex", value: traceHex },
    { label: "uppercase hex", value: traceHex.toUpperCase() },
    { label: "base64", value: Buffer.from(traceHex, "hex").toString("base64") },
    { label: "raw bytes", value: Buffer.from(traceHex, "hex") },
  ])("should read a $label trace id as lowercase hex", ({ value }) => {
    expect(readId(value, 16)).toBe(traceHex);
  });

  it.each([
    { label: "a hex id of the wrong length", value: "eee19b7ec3c1b174" },
    { label: "bytes of the wrong length", value: new Uint8Array(8).fill(1) },
    { label: "text that is neither hex nor base64", value: "not-an-id" },
    { label: "an empty string", value: "" },
    { label: "a missing value", value: undefined },
  ])("should reject $label", ({ value }) => {
    expect(readId(value, 16)).toBeNull();
  });

  it("should reject non-canonical base64 that only decodes to the right length", () => {
    expect(
      readId(Buffer.from("eee19b7ec3c1b174", "hex").toString("base64").replace("=", ""), 8),
    ).toBeNull();
  });

  it.each([
    { label: "hex", value: "0".repeat(32) },
    { label: "bytes", value: new Uint8Array(16) },
    { label: "base64", value: Buffer.alloc(16).toString("base64") },
  ])("should reject an all-zero $label id", ({ value }) => {
    expect(readId(value, 16)).toBeNull();
  });
});
