import { describe, expect, it } from "bun:test";

import { readChecksum } from "./read-checksum";

const checksums = ["aaa  openperf-setup-linux-arm64", "bbb *openperf-setup-linux-x64", ""].join(
  "\n",
);

describe("readChecksum", () => {
  it.each([
    { asset: "openperf-setup-linux-arm64", expected: "aaa" },
    { asset: "openperf-setup-linux-x64", expected: "bbb" },
    { asset: "openperf-setup-linux-riscv64", expected: undefined },
  ])("should read $expected for $asset", ({ asset, expected }) => {
    expect(readChecksum(checksums, asset)).toBe(expected);
  });
});
