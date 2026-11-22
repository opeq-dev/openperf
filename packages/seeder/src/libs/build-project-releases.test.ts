import { describe, expect, it } from "vite-plus/test";

import { buildProjectReleases } from "./build-project-releases";

const timeline = Array.from({ length: 20 }, (_, index) => ({
  version: `2026.09.${String(index + 1).padStart(2, "0")}.1`,
  deployedAt: new Date(2026, 8, index + 1, 12),
  required: index === 0 || index === 19,
}));

const until = new Date(2026, 8, 20, 18);

const build = (slug: string, taken: ReadonlySet<string> = new Set()) =>
  buildProjectReleases({ timeline, seed: "openperf", slug, taken, until });

describe("buildProjectReleases", () => {
  it("should always join required releases", () => {
    const joined = build("web").map((release) => release.releaseVersion);
    expect(joined).toEqual(expect.arrayContaining(["2026.09.01.1", "2026.09.20.1"]));
  });

  it("should bump the project version on every release it joins", () => {
    const versions = build("web").map((release) => release.version);
    expect(new Set(versions).size).toBe(versions.length);
  });

  it("should join the same shared releases regardless of how much history is seeded", () => {
    const listJoined = (items: typeof timeline) =>
      buildProjectReleases({
        timeline: items,
        seed: "openperf",
        slug: "web",
        taken: new Set(),
        until,
      })
        .map((release) => release.releaseVersion)
        .filter((version) => version > "2026.09.08");
    expect(listJoined(timeline.slice(5))).toEqual(listJoined(timeline));
  });

  it("should end on the shared release when it is not live elsewhere", () => {
    expect(build("web").at(-1)?.releaseVersion).toBe("2026.09.20.1");
  });

  it("should ship a project-only release when the latest release is already live elsewhere", () => {
    const releases = build("web", new Set(["2026.09.20.1"]));
    const [previous, last] = releases.slice(-2);
    expect(last?.releaseVersion).toBe(`web@${last?.version}`);
    expect(last?.version).not.toBe(previous?.version);
    expect(last?.deployedAt.getTime()).toBeGreaterThan(previous?.deployedAt.getTime() ?? 0);
    expect(last?.deployedAt.getTime()).toBeLessThanOrEqual(until.getTime());
  });
});
