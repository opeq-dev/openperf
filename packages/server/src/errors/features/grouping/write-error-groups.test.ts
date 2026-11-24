import { describe, expect, it, vi } from "bun:test";

import type { ClickhouseConnection } from "../../../platform/clickhouse";
import { ERROR_GROUPS_TABLE } from "../../constants";
import { buildTestErrorGroup, buildTestErrorObservation } from "../../libs/testing";
import { writeErrorGroups } from "./write-error-groups";

describe("writeErrorGroups", () => {
  it("should write the groups as rows of the error groups table", async () => {
    const insert = vi.fn<ClickhouseConnection["insert"]>(() => Promise.resolve());
    const group = buildTestErrorGroup(buildTestErrorObservation({ handled: false }), "resolved");

    await writeErrorGroups({ connection: { insert }, groups: [group] });

    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({
        table: ERROR_GROUPS_TABLE,
        values: [
          expect.objectContaining({ group_id: group.id, status: "resolved", handled: "unhandled" }),
        ],
      }),
    );
  });

  it("should not write without groups", async () => {
    const insert = vi.fn<ClickhouseConnection["insert"]>();

    await writeErrorGroups({ connection: { insert }, groups: [] });

    expect(insert).not.toHaveBeenCalled();
  });
});
