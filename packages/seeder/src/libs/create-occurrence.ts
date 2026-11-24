import { faker } from "@faker-js/faker/locale/en";

import { ENVIRONMENT_WEIGHTS } from "./constants";
import { generateOpaqueId } from "./generate-opaque-id";
import type { ErrorDefinition, ErrorOccurrence, TrafficSample } from "./types";

const networkish = /connect|read |fetch|timeout|failed|aborted/iu;

const messageVariations: Record<ErrorDefinition["vary"], (definition: ErrorDefinition) => string> =
  {
    code: (definition) =>
      networkish.test(definition.message)
        ? `${definition.message} (${faker.helpers.arrayElement(["ECONNRESET", "ECONNREFUSED", "ETIMEDOUT"])})`
        : definition.message,
    digits: (definition) =>
      `${definition.message} (card ****${faker.number.int({ min: 1000, max: 9999 })})`,
    none: (definition) => definition.message,
    path: (definition) =>
      `${definition.message} at ${faker.helpers.arrayElement([
        "items[0].productId",
        "items[3].quantity",
        "coupon",
        "items[7].variantId",
      ])}`,
  };

const variedMessage = (definition: ErrorDefinition): string =>
  messageVariations[definition.vary](definition);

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
  service: sample?.service ?? definition.service,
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
