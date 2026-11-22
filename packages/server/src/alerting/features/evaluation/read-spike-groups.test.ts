import { describe, expect, it } from "vite-plus/test";

import { buildTestAlertRule, createReadStub } from "../../libs/testing";
import { SPIKE_GROUP_LIMIT } from "./constants";
import { readSpikeGroups } from "./read-spike-groups";

const now = new Date("2026-10-02T12:00:00.000Z");

describe("readSpikeGroups", () => {
  it("should round a fractional threshold up and never go below one event", async () => {
    const { read, clickhouse } = createReadStub([]);
    for (const threshold of [2.1, 0, null]) {
      await readSpikeGroups({
        clickhouse,
        rule: buildTestAlertRule({ threshold }),
        firing: [],
        ignored: [],
        now,
      });
    }
    expect(read.mock.calls.map(([, parameters]) => parameters?.threshold)).toEqual([3, 1, 1]);
  });

  it("should widen the limit so firing groups always come back", async () => {
    const { read, clickhouse } = createReadStub([]);
    const firing = ["checkout", "cart"];
    await readSpikeGroups({ clickhouse, rule: buildTestAlertRule(), firing, ignored: [], now });
    const [sql, parameters] = read.mock.calls[0] ?? [];
    expect(sql).toContain(`LIMIT ${SPIKE_GROUP_LIMIT + firing.length}`);
    expect(parameters?.firing).toEqual(firing);
  });
});
