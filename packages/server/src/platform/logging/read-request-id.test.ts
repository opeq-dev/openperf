import { describe, expect, it } from "vite-plus/test";

import { readRequestId } from "./read-request-id";

const ULID = /^[0-9A-HJKMNP-TV-Z]{26}$/u;

const isTrustedProxy = (address: string) => address === "10.0.0.1";

describe("readRequestId", () => {
  it("should keep a request id set by a trusted proxy", () => {
    expect(
      readRequestId({
        address: "10.0.0.1",
        header: "8f14e45f-ceea-467f-a0e6-5f1b2b7a9c1d",
        isTrustedProxy,
      }),
    ).toBe("8f14e45f-ceea-467f-a0e6-5f1b2b7a9c1d");
  });

  it.each([
    ["an untrusted address", "203.0.113.7"],
    ["an unknown address", undefined],
  ])("should generate a new id when the header comes from %s", (_case, address) => {
    expect(readRequestId({ address, header: "forged", isTrustedProxy })).toMatch(ULID);
  });

  it.each([
    ["missing", null],
    ["empty", ""],
    ["too long", "a".repeat(65)],
    ["with spaces", "abc def"],
    ["with a line break", "abc\ninjected"],
  ])("should generate a new id when the proxy header is %s", (_case, header) => {
    expect(readRequestId({ address: "10.0.0.1", header, isTrustedProxy })).toMatch(ULID);
  });
});
