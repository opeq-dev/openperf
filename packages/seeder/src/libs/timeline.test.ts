import { describe, expect, it } from "vite-plus/test";

import { DAY_MS } from "./constants";
import { getIncidentWindow } from "./get-incident-window";
import { isInIncident } from "./is-in-incident";
import { listSeedHours } from "./list-seed-hours";
import { resolveWindow } from "./resolve-window";

describe("timeline", () => {
  it("should resolve a window of whole hours ending on the hour", () => {
    const window = resolveWindow({ days: 2 });
    expect(window.to.getMinutes()).toBe(0);
    expect(window.to.getSeconds()).toBe(0);
    expect(window.to.getTime() - window.from.getTime()).toBe(2 * DAY_MS);
    expect(listSeedHours(window)).toHaveLength(48);
  });

  it("should keep hour factors positive and bounded", () => {
    const window = resolveWindow({ days: 7 });
    for (const hour of listSeedHours(window)) {
      expect(hour.factor).toBeGreaterThan(0);
      expect(hour.factor).toBeLessThan(2.5);
    }
  });

  it("should place the incident on the day before the anchor between 14:00 and 16:00", () => {
    const to = new Date("2026-09-12T09:00:00");
    const incident = getIncidentWindow({ from: new Date(to.getTime() - 2 * DAY_MS), to });
    expect(incident.start.getHours()).toBe(14);
    expect(incident.end.getHours()).toBe(16);
    expect(incident.start.getDate()).toBe(11);
    expect(isInIncident({ moment: new Date(incident.start.getTime() + 1), incident })).toBe(true);
    expect(isInIncident({ moment: incident.end, incident })).toBe(false);
    expect(isInIncident({ moment: incident.start, incident })).toBe(true);
  });
});
