import { describe, expect, it } from "vite-plus/test";

import type { Row } from "../../../platform/clickhouse";
import { createTestTelemetryContext } from "../../../platform/clickhouse/libs/testing";
import { buildTestErrorRow } from "../../../testing";
import { readErrorOccurrence } from "./read-error-occurrence";

interface SetupParams {
  bounded: Row[];
  neighbours: Row[];
  unbounded?: Row[];
}

const range = { from: "2026-10-01T00:00:00.000Z", to: "2026-10-08T00:00:00.000Z" };

const setup = (rows: SetupParams) =>
  createTestTelemetryContext(({ sql }) => {
    if (!sql.includes("anchor_us")) {
      return rows.neighbours;
    }

    return sql.includes("BETWEEN") ? rows.bounded : (rows.unbounded ?? []);
  });

const anchor = buildTestErrorRow({ id: "e2", anchor_us: "1791237600000000" });

describe("readErrorOccurrence", () => {
  it("should return no occurrence and skip the neighbours when nothing matches", async () => {
    const { context, reads } = setup({ bounded: [], neighbours: [] });

    expect(
      await readErrorOccurrence({ context, projectId: "web", fingerprint: "f1", ...range }),
    ).toEqual({ occurrence: null, newerId: null, olderId: null, position: 0, total: 0 });
    expect(reads.some((read) => !read.sql.includes("anchor_us"))).toBe(false);
  });

  it("should place the occurrence between its neighbours inside the range", async () => {
    const { context, reads } = setup({
      bounded: [anchor],
      neighbours: [
        { total: "12", newer_count: "3", newer_id: "e1", older_count: "8", older_id: "e3" },
      ],
    });

    expect(
      await readErrorOccurrence({
        context,
        projectId: "web",
        fingerprint: "f1",
        eventId: "e2",
        ...range,
      }),
    ).toMatchObject({
      occurrence: { id: "e2" },
      newerId: "e1",
      olderId: "e3",
      position: 4,
      total: 12,
    });
    expect(reads.at(-1)?.sql).toContain("BETWEEN");
    expect(reads.at(-1)?.parameters).toMatchObject({ anchorId: "e2" });
  });

  it("should find a linked occurrence outside the range", async () => {
    const { context } = setup({
      bounded: [],
      unbounded: [anchor],
      neighbours: [{ total: "5", newer_count: "0", older_count: "5", older_id: "e9" }],
    });

    expect(
      await readErrorOccurrence({
        context,
        projectId: "web",
        fingerprint: "f1",
        eventId: "e2",
        ...range,
      }),
    ).toMatchObject({ occurrence: { id: "e2" }, newerId: null, olderId: "e9", total: 5 });
  });

  it("should look up the newest occurrence inside a bucket with an exclusive end", async () => {
    const { context, reads } = setup({ bounded: [], neighbours: [] });

    await readErrorOccurrence({
      context,
      projectId: "web",
      fingerprint: "f1",
      bucketFrom: "2026-10-05T10:00:00.000Z",
      bucketTo: "2026-10-05T11:00:00.000Z",
      ...range,
    });

    expect(reads[0]?.sql).toContain("timestamp < parseDateTime64BestEffort({bucketTo:String}");
    expect(reads[0]?.parameters).toMatchObject({
      bucketFrom: "2026-10-05T10:00:00.000Z",
      bucketTo: "2026-10-05T11:00:00.000Z",
    });
  });
});
