import { describe, expect, it } from "vite-plus/test";

import { readBearerToken } from "./read-bearer-token";

describe("readBearerToken", () => {
  it("should return any token from a bearer header", () => {
    expect(readBearerToken("Bearer eyJhbGciOiJFZERTQSJ9.e30.sig")).toBe(
      "eyJhbGciOiJFZERTQSJ9.e30.sig",
    );
  });

  it("should accept the scheme in any case", () => {
    expect(readBearerToken("bearer abc")).toBe("abc");
  });

  it("should ignore a missing, empty or non-bearer header", () => {
    expect(readBearerToken(null)).toBeNull();
    expect(readBearerToken("Bearer ")).toBeNull();
    expect(readBearerToken("Basic abc")).toBeNull();
  });
});
