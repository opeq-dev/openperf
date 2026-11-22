import { describe, expect, it } from "vite-plus/test";

import { readApiToken } from "./read-api-token";

describe("readApiToken", () => {
  it("should return the token from a bearer header with the API token prefix", () => {
    expect(readApiToken("Bearer opt_abc-DEF_123")).toBe("opt_abc-DEF_123");
  });

  it("should ignore a bearer token without the API token prefix", () => {
    expect(readApiToken("Bearer opf_01j9zabc")).toBeNull();
  });
});
