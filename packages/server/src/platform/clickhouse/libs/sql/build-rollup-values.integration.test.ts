import { afterAll, beforeAll, describe, expect, it } from "bun:test";

import { buildTestSpanRow, createTestClickhouse } from "../../../../testing";
import { buildRollupValues } from "./build-rollup-values";

const clickhouse = createTestClickhouse();
const projectId = `rollup-values-${crypto.randomUUID()}`;

beforeAll(async () => {
  const values = (
    [
      ["staging", "2026-11-02T10:00:00.000000Z"],
      ["production", "2026-11-03T10:00:00.000000Z"],
      ["production", "2026-11-03T11:00:00.000000Z"],
      ["preview", "2026-11-10T10:00:00.000000Z"],
    ] as const
  ).map(([environment, at]) =>
    buildTestSpanRow({
      project_id: projectId,
      span_id: crypto.randomUUID(),
      environment,
      start_time: at,
      end_time: at,
    }),
  );

  await clickhouse.insert({ table: "spans", columns: Object.keys(values[0] ?? {}), values });
});

afterAll(() => clickhouse.close());

describe("buildRollupValues", () => {
  it("should list the environments the projects reported on the days of the window", async () => {
    const query = buildRollupValues([projectId]);
    const rows = await clickhouse.read(query.sql, {
      ...query.parameters,
      from: "2026-11-02T12:00:00.000Z",
      to: "2026-11-03T00:00:00.000Z",
    });

    expect(rows.map((row) => row.value)).toEqual(["production", "staging"]);
  });
});
