import { afterAll, beforeAll, describe, expect, it } from "bun:test";

import { ATTR_VCS_REF_HEAD_REVISION } from "@openperf/shared/attributes";

import type { Row } from "../../../platform/clickhouse";
import { buildTestErrorRow, buildTestSpanRow, createTestClickhouse } from "../../../testing";
import { findReleaseRevision } from "./find-release-revision";

const clickhouse = createTestClickhouse();
const prefix = `release-revision-${crypto.randomUUID()}`;
const spanFirst = `${prefix}-span-first`;
const errorOnly = `${prefix}-error-only`;
const late = `${prefix}-late`;

interface SightingParams {
  at: string;
  projectId: string;
  ref?: string;
}

const resource = (ref?: string) => ({
  "service.version": "1.0.0",
  ...(ref ? { [ATTR_VCS_REF_HEAD_REVISION]: ref } : {}),
});

const span = ({ projectId, at, ref }: SightingParams) =>
  buildTestSpanRow({
    project_id: projectId,
    span_id: crypto.randomUUID(),
    start_time: at,
    end_time: at,
    resource_attributes: resource(ref),
  });

const error = ({ projectId, at, ref }: SightingParams) =>
  buildTestErrorRow({
    id: crypto.randomUUID(),
    project_id: projectId,
    timestamp: at,
    resource_attributes: resource(ref),
  });

const insert = (table: string, values: Row[]) =>
  clickhouse.insert({ table, columns: Object.keys(values[0] ?? {}), values });

beforeAll(async () => {
  await insert("spans", [
    span({ projectId: spanFirst, at: "2026-11-01T10:00:00.000000Z", ref: "span-sha" }),
    span({ projectId: errorOnly, at: "2026-11-01T10:00:00.000000Z" }),
    span({ projectId: late, at: "2026-11-01T10:00:00.000000Z" }),
    span({ projectId: late, at: "2026-11-03T10:00:00.000000Z", ref: "late-sha" }),
  ]);
  await insert("error_events", [
    error({ projectId: spanFirst, at: "2026-11-01T09:00:00.000000Z", ref: "error-sha" }),
    error({ projectId: errorOnly, at: "2026-11-01T11:00:00.000000Z", ref: "error-sha" }),
  ]);
});

afterAll(() => clickhouse.close());

describe("findReleaseRevision", () => {
  it.each([
    { name: "a span over an error", projectId: spanFirst, version: "1.0.0", ref: "span-sha" },
    { name: "an error without a span", projectId: errorOnly, version: "1.0.0", ref: "error-sha" },
    { name: "nothing after the first day", projectId: late, version: "1.0.0", ref: null },
    { name: "nothing for an unknown version", projectId: spanFirst, version: "9.9.9", ref: null },
  ])("should take the revision from $name", async ({ projectId, version, ref }) => {
    expect(await findReleaseRevision({ clickhouse, projectId, version })).toBe(ref);
  });
});
