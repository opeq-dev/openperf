import { describe, expect, it } from "bun:test";

import { readSyncCursor } from "./read-sync-cursor";

describe("readSyncCursor", () => {
  it("should throw when the cursor query returns no row", async () => {
    await expect(
      readSyncCursor({
        database: { execute: () => Promise.resolve([]) },
        name: "error_groups",
      }),
    ).rejects.toThrow("Sync cursor query returned no row for error_groups");
  });
});
