import { describe, expect, it } from "bun:test";

import { buildScenario } from "../build-scenario";
import { resolveWindow } from "../resolve-window";
import { planTriage } from "./plan-triage";

describe("planTriage", () => {
  it("should plan nothing for a scenario without the errors it triages", () => {
    const window = resolveWindow({ days: 14 });
    const scenario = { ...buildScenario({ volume: 1, window }), errors: [] };

    expect(planTriage({ scenario, window })).toEqual([]);
  });
});
