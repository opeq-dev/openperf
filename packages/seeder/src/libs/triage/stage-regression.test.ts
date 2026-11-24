import { describe, expect, it, vi } from "bun:test";

import { TableShape } from "@openperf/server/clickhouse";

import { buildScenario } from "../build-scenario";
import { resolveWindow } from "../resolve-window";
import {
  createUnreachableClickhouse,
  createUnreachableDatabase,
  mapSeedProjects,
} from "../testing";
import { stageRegression } from "./stage-regression";

describe("stageRegression", () => {
  it("should stage nothing for a scenario without the regressed error", async () => {
    const connection = createUnreachableClickhouse();
    const insert = vi.spyOn(connection, "insert");
    const window = resolveWindow({ days: 1 });

    expect(
      await stageRegression({
        author: { type: "system", id: "seeder", label: "Demo seeder" },
        connection,
        database: createUnreachableDatabase(),
        fingerprints: new Map(),
        organizationId: "organization",
        projects: mapSeedProjects("project"),
        scenario: { ...buildScenario({ volume: 1, window }), errors: [] },
        shape: new TableShape(connection),
        window,
      }),
    ).toEqual({ fingerprint: null, regressed: false });
    expect(insert).not.toHaveBeenCalled();
  });
});
