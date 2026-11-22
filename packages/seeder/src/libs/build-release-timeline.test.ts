import { describe, expect, it } from "vite-plus/test";

import { buildReleaseTimeline } from "./build-release-timeline";
import type { SeedWindow } from "./resolve-window";

const window = {
  from: new Date(2026, 8, 1, 12),
  to: new Date(2026, 8, 15, 12),
};

const incident = {
  start: new Date(2026, 8, 14, 14),
  end: new Date(2026, 8, 14, 16),
};

const listDeploys = (params: SeedWindow, around = incident) =>
  new Map(
    buildReleaseTimeline({ organizationId: "org", window: params, incident: around }).map(
      (release) => [release.version, release.deployedAt.getTime()],
    ),
  );

const listSharedDrift = (left: Map<string, number>, right: Map<string, number>) =>
  [...left].filter(([version, time]) => right.has(version) && right.get(version) !== time);

const countShared = (left: Map<string, number>, right: Map<string, number>) =>
  [...left.keys()].filter((version) => right.has(version)).length;

describe("buildReleaseTimeline", () => {
  it("should release before the window starts so every event has a version", () => {
    const [first] = buildReleaseTimeline({ organizationId: "org", window, incident });
    expect(first?.deployedAt.getTime()).toBeLessThan(window.from.getTime());
    expect(first?.required).toBe(true);
  });

  it("should ship a required release before the incident and a hotfix after it", () => {
    const releases = buildReleaseTimeline({ organizationId: "org", window, incident });
    const around = releases.filter((release) => release.deployedAt.getDate() === 14);
    expect(around.map((release) => [release.deployedAt.getHours(), release.required])).toEqual([
      [13, true],
      [17, true],
    ]);
  });

  it("should produce the same releases for every project of the organization", () => {
    const shifted = { from: new Date(2026, 8, 1, 15), to: new Date(2026, 8, 15, 15) };
    const listVersions = (params: SeedWindow) =>
      buildReleaseTimeline({ organizationId: "org", window: params, incident })
        .filter((release) => release.deployedAt.getTime() <= window.to.getTime())
        .map((release) => release.version);
    expect(listVersions(shifted)).toEqual(listVersions(window));
  });

  it.each([
    ...Array.from({ length: 10 }, (_, index) => ({
      name: `${10 - index} fewer days`,
      deploys: listDeploys({ from: new Date(2026, 8, 3 + index, 12), to: window.to }),
    })),
    {
      name: "a later window",
      deploys: listDeploys(
        { from: new Date(2026, 8, 2, 12), to: new Date(2026, 8, 16, 12) },
        { start: new Date(2026, 8, 15, 14), end: new Date(2026, 8, 15, 16) },
      ),
    },
  ])("should keep shared releases identical when a project is seeded with $name", ({ deploys }) => {
    const longer = listDeploys(window);
    expect(countShared(deploys, longer)).toBeGreaterThanOrEqual(3);
    expect(listSharedDrift(deploys, longer)).toEqual([]);
  });

  it("should deploy during working hours on every day across a clock change", () => {
    const releases = buildReleaseTimeline({
      organizationId: "org",
      window: { from: new Date(2026, 9, 20, 12), to: new Date(2026, 10, 5, 12) },
      incident: { start: new Date(2026, 10, 4, 14), end: new Date(2026, 10, 4, 16) },
    });
    const hours = releases.map((release) => release.deployedAt.getHours());
    expect(hours.every((hour) => hour >= 9 && hour <= 19)).toBe(true);
    expect(releases.filter((release) => release.deployedAt.getDate() === 4)).toHaveLength(2);
  });

  it.each(["org", "acme", "globex", "initech", "umbrella", "hooli"])(
    "should name every release of organization %s in one scheme without suffixes",
    (organizationId) => {
      const versions = buildReleaseTimeline({ organizationId, window, incident }).map(
        (release) => release.version,
      );
      const schemes = [
        /^\d{4}\.\d{2}\.\d{2}\.\d+$/u,
        /^\d{2}\.\d{1,2}\.\d+$/u,
        /^v\d+\.\d+\.\d+$/u,
      ];
      expect(
        schemes.filter((scheme) => versions.every((version) => scheme.test(version))),
      ).toHaveLength(1);
    },
  );

  it.each(["org", "acme", "globex"])(
    "should keep versions of organization %s unique across a window longer than a year",
    (organizationId) => {
      const versions = buildReleaseTimeline({
        organizationId,
        window: { from: new Date(2025, 0, 1, 12), to: new Date(2026, 1, 1, 12) },
        incident: { start: new Date(2026, 0, 31, 14), end: new Date(2026, 0, 31, 16) },
      }).map((release) => release.version);
      expect(new Set(versions).size).toBe(versions.length);
    },
  );

  it("should produce unique versions in deploy order", () => {
    const releases = buildReleaseTimeline({ organizationId: "org", window, incident });
    const times = releases.map((release) => release.deployedAt.getTime());
    expect(new Set(releases.map((release) => release.version)).size).toBe(releases.length);
    expect(times).toEqual(times.toSorted((left, right) => left - right));
  });
});
