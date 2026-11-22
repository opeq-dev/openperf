import { describe, expect, it } from "vite-plus/test";

import type { Row } from "../../../platform/clickhouse";
import { createTestTelemetryContext } from "../../../platform/clickhouse/libs/testing";
import { buildTestErrorRow } from "../../../testing";
import { readErrorFacts } from "./read-error-facts";

const summary: Row = {
  total: "12",
  services: ["web"],
  environments: ["staging", "production"],
  users: "3",
  latest_at: "2026-10-05T23:00:00.000000Z",
};

interface SetupParams {
  signature: Row[];
  summary: Row[];
}

const setup = (rows: SetupParams) =>
  createTestTelemetryContext(({ sql }) => {
    if (sql.includes("sum(cnt) AS total")) {
      return rows.summary;
    }

    return sql.includes("sample_id") ? rows.signature : [buildTestErrorRow()];
  });

const findSampleRead = (reads: ReturnType<typeof setup>["reads"]) =>
  reads.find((read) => read.sql.includes("FROM error_events") && !read.sql.includes("sample_id"));

const sampleParameters = (reads: ReturnType<typeof setup>["reads"]) =>
  reads.find((read) => read.sql.includes("id = {sampleId:String}"))?.parameters;

describe("readErrorFacts", () => {
  it("should report an unseen group as empty without loading a sample", async () => {
    const { context, reads } = setup({ summary: [{ total: "0" }], signature: [] });
    expect(await readErrorFacts({ context, projectId: "web", fingerprint: "f1" })).toEqual({
      count: 0,
      services: [],
      environments: [],
      users: 0,
      lastSeenAt: null,
      sample: null,
    });
    expect(findSampleRead(reads)).toBeUndefined();
  });

  it("should summarize the group and load the most typical occurrence", async () => {
    const { context, reads } = setup({
      summary: [summary],
      signature: [{ sample_id: "typical", sample_us: "1791237600000000", hits: "9" }],
    });
    const facts = await readErrorFacts({ context, projectId: "web", fingerprint: "f1" });
    expect(facts).toMatchObject({
      count: 12,
      services: ["web"],
      environments: ["production", "staging"],
      users: 3,
      lastSeenAt: "2026-10-05T23:00:00.000000Z",
      sample: { id: "sample", handled: false, culprit: null },
    });
    expect(sampleParameters(reads)).toMatchObject({
      sampleId: "typical",
      sampleUs: "1791237600000000",
    });
  });

  it("should fall back to the latest occurrence when no recent sample exists", async () => {
    const { context, reads } = setup({ summary: [summary], signature: [] });
    await readErrorFacts({ context, projectId: "web", fingerprint: "f1" });
    expect(findSampleRead(reads)?.sql).toContain("ORDER BY timestamp DESC, id DESC");
  });
});
