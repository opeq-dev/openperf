import { DAY_MS, HOUR_MS, SEMVER_EPOCH } from "./constants";
import { createSeededRandom } from "./create-seeded-random";
import type { IncidentWindow } from "./get-incident-window";
import type { SeedWindow } from "./resolve-window";
import type { OrganizationRelease } from "./types";

interface BuildReleaseTimelineParams {
  incident: IncidentWindow;
  organizationId: string;
  window: SeedWindow;
}

const toDayKey = (day: Date) =>
  [
    day.getFullYear(),
    String(day.getMonth() + 1).padStart(2, "0"),
    String(day.getDate()).padStart(2, "0"),
  ].join(".");

const getIsoWeekday = (day: Date) => (day.getDay() + 6) % 7;

const getIsoThursday = (day: Date) =>
  new Date(day.getFullYear(), day.getMonth(), day.getDate() + 3 - getIsoWeekday(day));

const getWeeksSinceEpoch = (day: Date) =>
  Math.round(
    (new Date(day.getFullYear(), day.getMonth(), day.getDate() - getIsoWeekday(day)).getTime() -
      SEMVER_EPOCH.getTime()) /
      (7 * DAY_MS),
  );

const getIsoWeek = (day: Date) => {
  const thursday = getIsoThursday(day);

  const firstThursday = new Date(thursday.getFullYear(), 0, 4);

  return (
    1 +
    Math.round(
      ((thursday.getTime() - firstThursday.getTime()) / DAY_MS - 3 + getIsoWeekday(firstThursday)) /
        7,
    )
  );
};

const releaseSchemes = ["daily", "weekly", "semver"] as const;

interface FormatVersionParams {
  day: Date;
  major: number;
  position: number;
  scheme: ReleaseScheme;
}

type ReleaseScheme = (typeof releaseSchemes)[number];

const versionFormatters: Record<
  ReleaseScheme,
  (params: { day: Date; major: number; ordinal: number; position: number }) => string
> = {
  daily: ({ day, position }) => `${toDayKey(day)}.${position + 1}`,
  semver: ({ day, major, ordinal }) => `v${major}.${getWeeksSinceEpoch(day)}.${ordinal}`,
  weekly: ({ day, ordinal }) =>
    `${getIsoThursday(day).getFullYear() % 100}.${getIsoWeek(day)}.${ordinal}`,
};

const formatVersion = ({ day, major, position, scheme }: FormatVersionParams) =>
  versionFormatters[scheme]({ day, major, ordinal: getIsoWeekday(day) * 2 + position, position });

export const buildReleaseTimeline = (params: BuildReleaseTimelineParams): OrganizationRelease[] => {
  const organization = createSeededRandom(`${params.organizationId}:release-scheme`);
  const scheme = releaseSchemes[Math.floor(organization() * releaseSchemes.length)] ?? "daily";
  const major = 3 + Math.floor(organization() * 5);
  const first = new Date(params.window.from);
  first.setHours(0, 0, 0, 0);
  first.setDate(first.getDate() - 1);
  const incidentDay = new Date(params.incident.start);
  incidentDay.setHours(0, 0, 0, 0);

  return Array.from(
    { length: Math.ceil((params.window.to.getTime() - first.getTime()) / DAY_MS) + 1 },
    (_, index) => new Date(first.getFullYear(), first.getMonth(), first.getDate() + index),
  )
    .filter((day) => day.getTime() < params.window.to.getTime())
    .flatMap((day, index) => {
      const random = createSeededRandom(`${params.organizationId}:${toDayKey(day)}`);
      const roll = random();
      const opening = 9 + Math.floor(random() * 11);
      const closing = 9 + ((opening - 8 + Math.floor(random() * 10)) % 11);
      const incident = day.getTime() === incidentDay.getTime();

      const moments = incident
        ? [params.incident.start.getTime() - HOUR_MS / 2, params.incident.end.getTime() + HOUR_MS]
        : [opening, closing]
            .slice(
              0,
              Math.max(Number(index === 0), [0.5, 0.9].filter((limit) => roll >= limit).length),
            )
            .toSorted((left, right) => left - right)
            .map((hour) =>
              new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour).getTime(),
            );

      return moments
        .filter((time) => time <= params.window.to.getTime())
        .map((time, position) => ({
          version: formatVersion({ day, major, position, scheme }),
          deployedAt: new Date(time),
          required: index === 0 || incident,
        }));
    });
};
