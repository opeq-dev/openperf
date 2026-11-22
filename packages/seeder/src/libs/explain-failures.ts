import { faker } from "@faker-js/faker/locale/en";
import { group } from "radashi";

import { createOccurrence } from "./create-occurrence";
import { isErrorActive } from "./is-error-active";
import { raisesOnSpan } from "./raises-on-span";
import type { SeedWindow } from "./resolve-window";
import type { ErrorDefinition, ErrorOccurrence, TrafficSample } from "./types";

const EXPLAINED_SHARE = 0.7;

interface ExplainFailuresParams {
  definitions: readonly ErrorDefinition[];
  samples: readonly TrafficSample[];
  silences?: ReadonlyMap<string, number> | undefined;
  window: SeedWindow;
}

export const explainFailures = (params: ExplainFailuresParams): ErrorOccurrence[] => {
  const byTransaction = group(
    params.definitions.filter((definition) => raisesOnSpan(definition) && definition.tie),
    (definition) => definition.tie?.transaction ?? "",
  );

  return params.samples
    .filter((sample) => sample.platform === "server" && !sample.ok)
    .flatMap((sample) => {
      const atMs = Date.parse(sample.timestamp);
      const candidates = (byTransaction[sample.transaction] ?? []).filter((definition) =>
        isErrorActive({ ...params, definition, atMs }),
      );

      if (candidates.length === 0 || !faker.datatype.boolean(EXPLAINED_SHARE)) {
        return [];
      }

      const definition = faker.helpers.weightedArrayElement(
        candidates.map((value) => ({ value, weight: value.perDay })),
      );

      return [createOccurrence({ definition, moment: new Date(atMs), sample })];
    });
};
