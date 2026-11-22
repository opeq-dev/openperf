import { describe, expect, it } from "vite-plus/test";

import type { Row } from "../../../platform/clickhouse";
import { readDependencySamples } from "./read-dependency-samples";

const row = (overrides: Row): Row => ({
  project_id: "p1",
  trace_id: "t1",
  segment_transaction: "POST /api/checkout",
  segment_op: "http.server",
  start_time: "2026-09-25T12:00:00.000Z",
  duration_ms: 5,
  status: "ok",
  example_text: "",
  ...overrides,
});

const where = { sql: "1", parameters: {} };

interface Answers {
  failed: Row[];
  hours: string[];
  slowest: Row[];
}

const createRead = ({ hours, slowest, failed }: Answers) => {
  const reads: string[] = [];

  const read = (sql: string) => {
    reads.push(sql);

    if (sql.includes("AS rank")) {
      return Promise.resolve(hours.map((bucket): Row => ({ bucket })));
    }

    return Promise.resolve(sql.includes("status = 'error'") ? failed : slowest);
  };

  return { read, reads };
};

describe("readDependencySamples", () => {
  it("should drop a failed span that is also among the slowest", async () => {
    const { read } = createRead({
      hours: ["2026-09-25T12:00:00.000Z"],
      slowest: [row({ span_id: "a" }), row({ span_id: "b", status: "error" })],
      failed: [row({ span_id: "b", status: "error" })],
    });
    const result = await readDependencySamples({ read, where });
    expect(result.samples.map((sample) => sample.spanId)).toEqual(["a", "b"]);
  });

  it("should read spans only inside the hours the rollup picked", async () => {
    const { read, reads } = createRead({
      hours: ["2026-09-25T12:00:00.000Z"],
      slowest: [row({ span_id: "a" })],
      failed: [],
    });
    await readDependencySamples({ read, where });
    expect(reads.filter((sql) => sql.includes("sampleHour0"))).toHaveLength(2);
  });

  it("should skip the span read when no hour has a sample", async () => {
    const { read, reads } = createRead({ hours: [], slowest: [row({ span_id: "a" })], failed: [] });
    const result = await readDependencySamples({ read, where });
    expect(result.samples).toEqual([]);
    expect(reads.some((sql) => sql.includes("sampleHour"))).toBe(false);
  });

  it("should take the example text from the first sample that has one", async () => {
    const { read } = createRead({
      hours: ["2026-09-25T12:00:00.000Z"],
      slowest: [
        row({ span_id: "a" }),
        row({ span_id: "b", example_text: "SELECT * FROM items WHERE id = 7" }),
      ],
      failed: [],
    });
    const result = await readDependencySamples({ read, where });
    expect(result.exampleText).toBe("SELECT * FROM items WHERE id = 7");
  });
});
