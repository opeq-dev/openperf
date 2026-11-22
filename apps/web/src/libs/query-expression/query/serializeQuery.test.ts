import { describe, expect, it } from "vite-plus/test";

import { serializeQuery } from "./serializeQuery";

const keys = ["query", "status", "severity", "range"];

describe("serializeQuery", () => {
  it("should keep only the given keys with defined values", () => {
    expect(
      serializeQuery({
        keys,
        search: { query: "timeout", severity: ["error"], range: "1h", cursor: "next" },
      }),
    ).toEqual({ query: "timeout", severity: ["error"], range: "1h" });
  });

  it("should drop empty text and missing values but keep an explicit all selection", () => {
    expect(serializeQuery({ keys, search: { query: "", status: [] } })).toEqual({
      status: [],
    });
  });
});
