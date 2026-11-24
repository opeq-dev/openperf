import { afterAll, beforeAll, describe, expect, it } from "bun:test";

import { createCache } from "../../../platform/cache";
import { ReadCache } from "../../../platform/clickhouse";
import { buildTestErrorRow, createTestClickhouse } from "../../../testing";
import { listErrorEvents } from "./list-error-events";

const clickhouse = createTestClickhouse();
const projectId = `error-events-${crypto.randomUUID()}`;
const context = {
  cache: new ReadCache({ cache: createCache({ namespace: projectId }), clickhouse }),
  clickhouse,
};

beforeAll(async () => {
  const values = (
    [
      ["first", "f1", "2026-11-01T10:00:00.000000Z"],
      ["second", "f1", "2026-11-01T11:00:00.000000Z"],
      ["third", "f1", "2026-11-01T12:00:00.000000Z"],
      ["other", "f2", "2026-11-01T13:00:00.000000Z"],
    ] as const
  ).map(([id, fingerprint, timestamp]) =>
    buildTestErrorRow({ id, project_id: projectId, fingerprint, timestamp, handled: "handled" }),
  );

  await clickhouse.insert({ table: "error_events", columns: Object.keys(values[0] ?? {}), values });
});

afterAll(() => clickhouse.close());

describe("listErrorEvents", () => {
  it("should page through the events of one error group newest first", async () => {
    const first = await listErrorEvents({ context, projectId, fingerprint: "f1", limit: 2 });
    const second = await listErrorEvents({
      context,
      projectId,
      fingerprint: "f1",
      limit: 2,
      cursor: first.nextCursor ?? undefined,
    });

    expect(first.data.map((event) => event.id)).toEqual(["third", "second"]);
    expect(first.data[0]).toMatchObject({ fingerprint: "f1", handled: true, message: "boom" });
    expect(second).toMatchObject({ data: [{ id: "first" }], nextCursor: null });
  });
});
