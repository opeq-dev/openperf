import { faker } from "@faker-js/faker/locale/en";
import type { DemoService } from "@openperf/server/ingest";
import {
  ATTR_MESSAGING_DESTINATION_NAME,
  ATTR_MESSAGING_SYSTEM_NAME,
} from "@openperf/shared/attributes";

import { createDbChildren } from "./create-db-children";
import { createSpanDraft } from "./create-span-draft";
import { generateRandomHex } from "./generate-random-hex";
import { sampleLognormalMs } from "./sample-lognormal-ms";
import type { QueueTemplate } from "./server-routes";
import type { ChildSpec, SeedResource, SpanCommon } from "./types";

interface BuildQueueSpecParams {
  common: SpanCommon;
  queue: QueueTemplate;
  resourceFor: (service: DemoService) => SeedResource;
}

export const buildQueueSpec = ({ common, queue, resourceFor }: BuildQueueSpecParams): ChildSpec => {
  const attributes = {
    [ATTR_MESSAGING_SYSTEM_NAME]: queue.system,
    [ATTR_MESSAGING_DESTINATION_NAME]: queue.destination,
  };

  return {
    role: "queue",
    share: 0.05,
    span: {
      name: `${queue.destination} publish`,
      kind: "producer",
      attributes: { ...attributes, "messaging.operation.type": "publish" },
    },
    downstream: (producer) => {
      const consumerCommon = { ...common, resource: resourceFor(queue.consumer) };
      const startMs = producer.endMs + faker.number.int({ min: 50, max: 2000 });
      const consumer = createSpanDraft({
        common: consumerCommon,
        span: {
          spanId: generateRandomHex(16),
          parentSpanId: producer.spanId,
          name: `${queue.destination} process`,
          kind: "consumer",
          startMs,
          endMs: startMs + Math.max(4, sampleLognormalMs({ medianMs: queue.medianMs, sigma: 0.4 })),
          attributes: { ...attributes, "messaging.operation.type": "process" },
        },
      });

      return [
        consumer,
        ...createDbChildren({
          common: consumerCommon,
          parent: consumer,
          names: queue.db,
          system: "postgresql",
        }),
      ];
    },
  };
};
