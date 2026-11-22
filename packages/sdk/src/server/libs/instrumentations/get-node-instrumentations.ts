import { FastifyOtelInstrumentation } from "@fastify/otel";
import {
  getNodeAutoInstrumentations,
  type InstrumentationConfigMap,
} from "@opentelemetry/auto-instrumentations-node";
import { getStringFromEnv } from "@opentelemetry/core";
import type { Instrumentation } from "@opentelemetry/instrumentation";

export interface GetNodeInstrumentationsParams {
  captureLogs: boolean | undefined;
  config?: InstrumentationConfigMap;
}

export const getNodeInstrumentations = ({
  captureLogs,
  config,
}: GetNodeInstrumentationsParams): Instrumentation[] => {
  const logSending = { disableLogSending: captureLogs === false };

  return [
    ...getNodeAutoInstrumentations({
      ...(getStringFromEnv("OTEL_NODE_ENABLED_INSTRUMENTATIONS")
        ? {}
        : {
            "@opentelemetry/instrumentation-dns": { enabled: false },
            "@opentelemetry/instrumentation-net": { enabled: false },
            "@opentelemetry/instrumentation-router": { enabled: false },
            "@opentelemetry/instrumentation-runtime-node": { enabled: false },
          }),
      "@opentelemetry/instrumentation-bunyan": logSending,
      "@opentelemetry/instrumentation-pino": logSending,
      "@opentelemetry/instrumentation-winston": logSending,
      ...config,
    }),
    new FastifyOtelInstrumentation({ registerOnInitialization: true }),
  ];
};
