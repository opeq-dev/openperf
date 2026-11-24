import { describe, expect, it, vi } from "bun:test";

import { createUnreachableClickhouse, createUnreachableDatabase } from "../testing";
import { applyTriageAction } from "./apply-triage-action";

describe("applyTriageAction", () => {
  it("should change nothing when none of its errors was seeded", async () => {
    const database = createUnreachableDatabase();
    const select = vi.spyOn(database, "select");

    expect(
      await applyTriageAction({
        action: { atMs: 0, keys: ["heap-out-of-memory"], status: "resolved", silences: true },
        author: { type: "system", id: "seeder", label: "Demo seeder" },
        connection: createUnreachableClickhouse(),
        database,
        fingerprints: new Map([["rate-limited", "f1"]]),
        organizationId: "organization",
        projectIds: ["project"],
      }),
    ).toEqual([]);
    expect(select).not.toHaveBeenCalled();
  });
});
