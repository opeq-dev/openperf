import { HOUR_MS } from "./constants";
import { createSeededRandom } from "./create-seeded-random";
import type { OrganizationRelease, ScenarioRelease } from "./types";

interface BuildProjectReleasesParams {
  seed: string;
  slug: string;
  taken: ReadonlySet<string>;
  timeline: readonly OrganizationRelease[];
  until: Date;
}

export const buildProjectReleases = (params: BuildProjectReleasesParams): ScenarioRelease[] => {
  const random = createSeededRandom(`${params.seed}:${params.slug}`);

  const joined = params.timeline.filter(
    (item) =>
      item.required || createSeededRandom(`${params.seed}:${params.slug}:${item.version}`)() < 0.7,
  );

  const last = joined.at(-1);

  const pending =
    last && params.taken.has(last.version)
      ? [
          ...joined,
          {
            version: null,
            deployedAt: new Date(
              last.deployedAt.getTime() +
                Math.min(2 * HOUR_MS, (params.until.getTime() - last.deployedAt.getTime()) / 2),
            ),
          },
        ]
      : joined;

  let version = `${1 + Math.floor(random() * 4)}.${Math.floor(random() * 15)}.0`;

  return pending.map((item) => {
    const [major = 1, minor = 0, patch = 0] = version.split(".").map(Number);
    const roll = random();

    if (roll < 0.6) {
      version = `${major}.${minor}.${patch + 1}`;
    } else if (roll < 0.9) {
      version = `${major}.${minor + 1}.0`;
    } else {
      version = `${major + 1}.0.0`;
    }

    return {
      releaseVersion: item.version ?? `${params.slug}@${version}`,
      version,
      deployedAt: item.deployedAt,
    };
  });
};
