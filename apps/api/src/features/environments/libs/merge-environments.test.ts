import { describe, expect, it } from "vite-plus/test";

import { mergeEnvironments } from "./merge-environments";

describe("mergeEnvironments", () => {
  it("should exclude hidden values and sort the rest", () => {
    expect(
      mergeEnvironments({ environments: ["staging", "production", "dev"], hidden: ["dev"] }),
    ).toEqual({ environments: ["production", "staging"], hidden: ["dev"] });
  });

  it("should drop empty values and collapse duplicates", () => {
    expect(
      mergeEnvironments({ environments: ["production", "", "production", "dev"], hidden: [] }),
    ).toEqual({ environments: ["dev", "production"], hidden: [] });
  });

  it("should dedupe and sort the hidden list without mutating the input", () => {
    const hidden = ["staging", "dev", "staging"];
    expect(mergeEnvironments({ environments: [], hidden })).toEqual({
      environments: [],
      hidden: ["dev", "staging"],
    });
    expect(hidden).toEqual(["staging", "dev", "staging"]);
  });
});
