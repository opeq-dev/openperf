import { faker } from "@faker-js/faker/locale/en";

import { ENVIRONMENT_WEIGHTS } from "./constants";
import { generateOpaqueId } from "./generate-opaque-id";
import type { ErrorDefinition, ErrorOccurrence, TrafficSample } from "./types";

const networkish = /connect|read |fetch|timeout|failed|aborted/iu;

const variedMessage = (definition: ErrorDefinition): string => {
  switch (definition.vary) {
    case "code": {
      if (!networkish.test(definition.message)) {
        return definition.message;
      }

      return `${definition.message} (${faker.helpers.arrayElement(["ECONNRESET", "ECONNREFUSED", "ETIMEDOUT"])})`;
    }
    case "digits": {
      return `${definition.message} (card ****${faker.number.int({ min: 1000, max: 9999 })})`;
    }
    case "none": {
      return definition.message;
    }
    case "path": {
      return `${definition.message} at ${faker.helpers.arrayElement([
        "items[0].productId",
        "items[3].quantity",
        "coupon",
        "items[7].variantId",
      ])}`;
    }
    default: {
      const exhaustive: never = definition.vary;
      return exhaustive;
    }
  }
};

interface CreateOccurrenceParams {
  definition: ErrorDefinition;
  moment: Date;
  sample: null | TrafficSample;
}

export const createOccurrence = ({
  definition,
  moment,
  sample,
}: CreateOccurrenceParams): ErrorOccurrence => ({
  definition,
  sample,
  atMs: sample
    ? Date.parse(sample.timestamp) + faker.number.int(Math.max(0, sample.durationMs - 1))
    : moment.getTime(),
  errorId: generateOpaqueId(),
  message: variedMessage(definition),
  stack: definition.stack,
  environment: sample?.environment ?? faker.helpers.weightedArrayElement(ENVIRONMENT_WEIGHTS),
  serviceName: sample?.serviceName ?? definition.service,
  requestId: sample?.requestId ?? generateOpaqueId(),
  user: sample?.user ?? null,
  context:
    definition.platform === "browser"
      ? { clientAddress: faker.internet.ip(), userAgent: faker.internet.userAgent() }
      : {
          clientAddress: `10.0.${faker.number.int(255)}.${faker.number.int({ min: 1, max: 254 })}`,
          userAgent: null,
        },
});
