import { describe, expect, it } from "vite-plus/test";

import { buildGridQuery } from "./build-grid-query";

describe("buildGridQuery", () => {
  it("should end the grid with the bucket that holds the end of the window", () => {
    const sql = buildGridQuery({ sources: { stats: "SELECT 1" }, columns: ["stats.total"] });
    expect(sql).toMatch(/\{to:String\}, 6, 'UTC'\)\) - 1, /u);
    expect(sql).toMatch(/1000000\)\s*\+ 1,\s*1\s*\)\)/u);
  });

  it("should keep missing buckets null only when asked", () => {
    const params = { sources: { stats: "SELECT 1" }, columns: ["stats.total"] };
    expect(buildGridQuery(params)).not.toContain("join_use_nulls");
    expect(buildGridQuery({ ...params, joinUseNulls: true })).toMatch(
      /SETTINGS join_use_nulls = 1$/u,
    );
  });
});
