import { describe, expect, it } from "bun:test";

import { getTableConfig, pgTable, text } from "drizzle-orm/pg-core";

import { indexNotNull } from "./index-not-null";

describe("indexNotNull", () => {
  it("should define a partial index filtering out null values", () => {
    const sample = pgTable("sample", { createdBy: text("created_by") }, (table) => [
      indexNotNull("sample_created_by_idx", table.createdBy),
    ]);

    const [created] = getTableConfig(sample).indexes;

    expect(created?.config.name).toBe("sample_created_by_idx");
    expect(created?.config.where).toBeDefined();
  });
});
