import { afterAll, beforeAll, describe, expect, it } from "bun:test";

import { createCache } from "../../../platform/cache";
import { ReadCache } from "../../../platform/clickhouse";
import { buildTestErrorRow, createTestClickhouse } from "../../../testing";
import { countErrorGroupsByRelease } from "./count-error-groups-by-release";

const clickhouse = createTestClickhouse();
const projectId = `release-groups-${crypto.randomUUID()}`;
const base = Math.floor(Date.now() / 3_600_000) * 3_600_000 - 6 * 3_600_000;
const context = {
  cache: new ReadCache({ cache: createCache({ namespace: projectId }), clickhouse }),
  clickhouse,
};

const at = (minutes: number) => new Date(base + minutes * 60_000).toISOString();

const group = (fingerprint: string, firstSeen: string) => ({
  project_id: projectId,
  fingerprint,
  group_id: fingerprint,
  status: "unresolved",
  status_changed_at: firstSeen,
  first_seen: firstSeen,
  type: "TypeError",
  message: "boom",
  level: "error",
  platform: "browser",
  revision: 1,
});

beforeAll(async () => {
  const groups = [group("fresh", at(30)), group("stale", at(-600)), group("later", at(150))];
  const events = (
    [
      ["fresh", "2.0.0", 30],
      ["fresh", "2.0.0", 90],
      ["stale", "2.0.0", 45],
      ["later", "2.0.0", 150],
      ["later", "3.0.0", 150],
    ] as const
  ).map(([fingerprint, version, minutes]) =>
    buildTestErrorRow({
      id: `${fingerprint}-${version}-${minutes}`,
      project_id: projectId,
      fingerprint,
      timestamp: at(minutes),
      resource_attributes: { "service.version": version },
    }),
  );

  await Promise.all([
    clickhouse.insert({
      table: "error_groups",
      columns: Object.keys(groups[0] ?? {}),
      values: groups,
    }),
    clickhouse.insert({
      table: "error_events",
      columns: Object.keys(events[0] ?? {}),
      values: events,
    }),
  ]);
});

afterAll(() => clickhouse.close());

describe("countErrorGroupsByRelease", () => {
  it("should count the groups first seen in each release since it shipped", async () => {
    const counts = await countErrorGroupsByRelease({
      context,
      releases: [
        { projectId, version: "2.0.0", since: at(0) },
        { projectId, version: "3.0.0", since: at(120) },
      ],
      to: at(240),
    });

    expect(counts.toSorted((left, right) => left.version.localeCompare(right.version))).toEqual([
      { projectId, version: "2.0.0", count: 2 },
      { projectId, version: "3.0.0", count: 1 },
    ]);
  });

  it("should read nothing when there are no releases", async () => {
    expect(await countErrorGroupsByRelease({ context, releases: [], to: at(240) })).toEqual([]);
  });
});
