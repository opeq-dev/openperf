import { describe, expect, it } from "bun:test";

import { buildProjectDsn } from "./buildProjectDsn";

describe("buildProjectDsn", () => {
  it.each([
    { ingestOrigin: "https://ingest.example.com", expected: "https://opf_key@ingest.example.com" },
    { ingestOrigin: "http://localhost:4318", expected: "http://opf_key@localhost:4318" },
    { ingestOrigin: "https://ingest.example.com/", expected: "https://opf_key@ingest.example.com" },
  ])("should put the key into $ingestOrigin as $expected", ({ ingestOrigin, expected }) => {
    expect(buildProjectDsn({ dsn: "opf_key", ingestOrigin })).toBe(expected);
  });
});
