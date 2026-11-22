import { describe, expect, it } from "vite-plus/test";

import { getVersionAt } from "./get-version-at";

const releases = [
  { version: "1.0.0", deployedAt: new Date("2026-09-01T00:00:00.000Z") },
  { version: "1.0.1", deployedAt: new Date("2026-09-03T00:00:00.000Z") },
];

describe("getVersionAt", () => {
  it.each([
    {
      behavior: "pick the latest release deployed before the moment",
      items: releases,
      moment: "2026-09-04",
      version: "1.0.1",
    },
    {
      behavior: "pick the release deployed exactly at the moment",
      items: releases,
      moment: "2026-09-03",
      version: "1.0.1",
    },
    {
      behavior: "fall back to the first release when the moment precedes every deploy",
      items: releases,
      moment: "2026-08-01",
      version: "1.0.0",
    },
    {
      behavior: "fall back to a default version when there are no releases",
      items: [],
      moment: "2026-09-04",
      version: "1.0.0",
    },
  ])("should $behavior", ({ items, moment, version }) => {
    expect(
      getVersionAt({
        releases: items,
        moment: new Date(`${moment}T00:00:00.000Z`),
        environment: "production",
      }),
    ).toBe(version);
  });

  it("should switch staging to a release before production gets it", () => {
    const moment = new Date("2026-09-02T23:50:00.000Z");
    expect(getVersionAt({ releases, moment, environment: "staging" })).toBe("1.0.1");
    expect(getVersionAt({ releases, moment, environment: "production" })).toBe("1.0.0");
  });
});
