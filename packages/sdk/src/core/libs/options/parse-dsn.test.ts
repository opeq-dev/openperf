import { describe, expect, it } from "vite-plus/test";

import { parseDsn } from "./parse-dsn";

describe("parseDsn", () => {
  it("should split the token and the endpoint when the DSN is valid", () => {
    expect(parseDsn("https://opf_01abc@ingest.example.com")).toEqual({
      endpoint: "https://ingest.example.com",
      token: "opf_01abc",
    });
  });

  it("should keep the path and port when ingest runs behind a prefix", () => {
    expect(parseDsn("http://opf_01abc@localhost:4318/ingest/")).toEqual({
      endpoint: "http://localhost:4318/ingest",
      token: "opf_01abc",
    });
  });

  it.each([
    ["a bare token", "opf_01abc"],
    ["a missing token", "https://ingest.example.com"],
    ["a token without the prefix", "https://abc@ingest.example.com"],
    ["an unsupported protocol", "ftp://opf_01abc@ingest.example.com"],
  ])("should throw when the DSN has %s", (_, dsn) => {
    expect(() => parseDsn(dsn)).toThrow(TypeError);
  });
});
