import { faker } from "@faker-js/faker/locale/en";
import { group } from "radashi";

import { DAY_MS } from "./constants";
import { createOccurrence } from "./create-occurrence";
import { explainFailures } from "./explain-failures";
import { getIncidentWindow, type IncidentWindow } from "./get-incident-window";
import { isErrorActive } from "./is-error-active";
import { isInIncident } from "./is-in-incident";
import type { SeedHour } from "./list-seed-hours";
import { pickMomentIn } from "./pick-moment-in";
import { raisesOnSpan } from "./raises-on-span";
import type { SeedWindow } from "./resolve-window";
import { sampleCount } from "./sample-count";
import type { ErrorDefinition, ErrorOccurrence, Scenario, TrafficSample } from "./types";

const BURST_BASELINE = 0.12;
const BURST_SPIKE = 9;

interface ListMomentsParams {
  definition: ErrorDefinition;
  hours: readonly SeedHour[];
  incident: IncidentWindow;
  volume: number;
  window: SeedWindow;
}

const listMoments = (params: ListMomentsParams): Date[] => {
  const scale = params.definition.scaleWithVolume === false ? 1 : params.volume;

  if (params.definition.profile === "rare") {
    return faker.datatype.boolean(Math.min(0.85, params.definition.perDay * scale))
      ? [pickMomentIn(faker.helpers.arrayElement(params.hours))]
      : [];
  }

  const cutoff = params.window.to.getTime() - (params.definition.endedDaysAgo ?? 3) * DAY_MS;

  return params.hours
    .filter((hour) => params.definition.profile !== "ended" || hour.start.getTime() < cutoff)
    .flatMap((hour) => {
      const burst = isInIncident({ moment: hour.start, incident: params.incident })
        ? BURST_SPIKE
        : BURST_BASELINE;

      const spike = params.definition.profile === "burst" ? burst : 1;

      return faker.helpers.multiple(() => pickMomentIn(hour), {
        count: sampleCount((params.definition.perDay * scale * spike * hour.factor) / 24),
      });
    });
};

interface GenerateErrorsParams {
  hours: readonly SeedHour[];
  samples: readonly TrafficSample[];
  scenario: Scenario;
  silences?: ReadonlyMap<string, number> | undefined;
  volume: number;
  window: SeedWindow;
}

export const generateErrors = (params: GenerateErrorsParams): ErrorOccurrence[] => {
  const incident = getIncidentWindow(params.window);
  const byTransaction = group(
    params.samples,
    (sample) => `${sample.platform}:${sample.transaction}`,
  );
  const taken = new Set<string>();

  const pickSample = (definition: ErrorDefinition): null | TrafficSample => {
    const free = (
      byTransaction[`${definition.platform}:${definition.tie?.transaction ?? ""}`] ?? []
    ).filter((sample) => !taken.has(`${sample.traceId}:${definition.key}`));
    const sample = free.length > 0 ? faker.helpers.arrayElement(free) : null;

    if (sample) {
      taken.add(`${sample.traceId}:${definition.key}`);
    }

    return sample;
  };

  return [
    ...explainFailures({
      definitions: params.scenario.errors,
      samples: params.samples,
      silences: params.silences,
      window: params.window,
    }),
    ...params.scenario.errors
      .filter((definition) => !(raisesOnSpan(definition) && definition.tie))
      .flatMap((definition) =>
        listMoments({
          definition,
          hours: params.hours,
          volume: params.volume,
          window: params.window,
          incident,
        })
          .filter((moment) =>
            isErrorActive({
              definition,
              atMs: moment.getTime(),
              silences: params.silences,
              window: params.window,
            }),
          )
          .map((moment) =>
            createOccurrence({
              definition,
              moment,
              sample: definition.tie ? pickSample(definition) : null,
            }),
          ),
      ),
  ];
};
