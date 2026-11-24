import { describe, expect, it } from "bun:test";

import { buildScenario } from "./build-scenario";
import { createThirdPartyRequests } from "./create-third-party-requests";

const scenario = buildScenario({ volume: 1, platform: "browser" });

const request = (loadMs: number, requestTargets: typeof scenario.requestTargets) =>
  createThirdPartyRequests({
    common: { resource: { attributes: {}, service: "web" }, traceId: "trace", user: null },
    loadMs,
    pageloadSpanId: "pageload",
    scenario: { ...scenario, requestTargets },
    startMs: 0,
  });

describe("createThirdPartyRequests", () => {
  it.each([
    { name: "a page that loaded in under 20 ms", loadMs: 19, targets: scenario.requestTargets },
    { name: "a scenario without third parties", loadMs: 2000, targets: [] },
  ])("should make no requests for $name", ({ loadMs, targets }) => {
    expect(request(loadMs, targets)).toEqual([]);
  });
});
