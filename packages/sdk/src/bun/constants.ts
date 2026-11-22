import type { ResourceDetector } from "@opentelemetry/resources";
import {
  ATTR_PROCESS_RUNTIME_DESCRIPTION,
  ATTR_PROCESS_RUNTIME_NAME,
  ATTR_PROCESS_RUNTIME_VERSION,
} from "@opentelemetry/semantic-conventions/incubating";

import { RESOURCE_DETECTORS } from "../server";
import { getBun } from "./libs/runtime";

export const BUN_RESOURCE_DETECTORS: readonly ResourceDetector[] = [
  ...RESOURCE_DETECTORS,
  {
    detect: () => {
      return {
        attributes: {
          [ATTR_PROCESS_RUNTIME_DESCRIPTION]: "Bun",
          [ATTR_PROCESS_RUNTIME_NAME]: "bun",
          [ATTR_PROCESS_RUNTIME_VERSION]: getBun().version,
        },
      };
    },
  },
];
