import { describe, expect, it } from "bun:test";

import { getIngestKey } from "./get-ingest-key";

describe("getIngestKey", () => {
  it.each([
    {
      label: "a bearer token over the query",
      query: "?key=query",
      authorization: "Bearer header",
      expected: "header",
    },
    {
      label: "the trimmed query key",
      query: "?key=%20query%20",
      authorization: undefined,
      expected: "query",
    },
    {
      label: "the query key over a non-bearer header",
      query: "?key=query",
      authorization: "Basic dXNlcjpwYXNz",
      expected: "query",
    },
    {
      label: "the query key without a trailing fragment",
      query: "?other=1&key=query#section",
      authorization: undefined,
      expected: "query",
    },
    {
      label: "an empty key when none is presented",
      query: "",
      authorization: undefined,
      expected: "",
    },
  ])("should read $label", ({ query, authorization, expected }) => {
    expect(
      getIngestKey(
        new Request(
          `https://ingest.test/v1/traces${query}`,
          authorization ? { headers: { authorization } } : {},
        ),
      ),
    ).toBe(expected);
  });
});
