import {
  ATTR_EXCEPTION_MESSAGE,
  ATTR_EXCEPTION_STACKTRACE,
  ATTR_EXCEPTION_TYPE,
  OPENPERF_ATTR,
} from "@openperf/shared/attributes";

import { getVersionAt } from "./get-version-at";
import { minifyStack } from "./source-maps";
import type { Attributes, ErrorOccurrence, Scenario } from "./types";

interface CreateExceptionAttributesParams {
  occurrence: ErrorOccurrence;
  scenario: Scenario;
}

export const createExceptionAttributes = ({
  occurrence,
  scenario,
}: CreateExceptionAttributesParams): Attributes => ({
  [ATTR_EXCEPTION_TYPE]: occurrence.definition.type,
  [ATTR_EXCEPTION_MESSAGE]: occurrence.message,
  ...(occurrence.stack === null
    ? {}
    : {
        [ATTR_EXCEPTION_STACKTRACE]:
          occurrence.definition.platform === "browser"
            ? minifyStack({
                bundle: scenario.bundle,
                origin: scenario.webOrigin,
                stack: occurrence.stack,
                version: getVersionAt({
                  releases: scenario.releases,
                  environment: occurrence.environment,
                  moment: new Date(
                    occurrence.sample ? Date.parse(occurrence.sample.timestamp) : occurrence.atMs,
                  ),
                }),
              })
            : occurrence.stack,
      }),
  [OPENPERF_ATTR.errorId]: occurrence.errorId,
  ...(occurrence.definition.handled === null
    ? {}
    : { [OPENPERF_ATTR.errorHandled]: occurrence.definition.handled }),
});
