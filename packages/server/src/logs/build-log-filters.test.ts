import { describe, expect, it } from "vite-plus/test";

import { buildLogFilters } from "./build-log-filters";

const window = { from: "2026-10-05T00:00:00.000Z", to: "2026-10-06T00:00:00.000Z" };

describe("buildLogFilters", () => {
  it("should match a single word through the text index alone", () => {
    const { sql } = buildLogFilters({ ...window, message: "Timeout" });
    expect(sql).toContain("hasAllTokens(body, {search:String})");
    expect(sql).not.toContain("positionCaseInsensitiveUTF8");
  });

  it("should keep the words of a phrase in their order", () => {
    const { sql, parameters } = buildLogFilters({ ...window, message: "payment failed" });
    expect(sql).toContain("positionCaseInsensitiveUTF8(body, {search:String}) > 0");
    expect(parameters).toMatchObject({ search: "payment failed" });
  });
});
