import {
  ATTR_DEPLOYMENT_ENVIRONMENT_NAME,
  ATTR_SERVICE_NAME,
  ATTR_SERVICE_VERSION,
} from "@openperf/shared/attributes";
import { logs, trace } from "@opentelemetry/api";
import { SDK_INFO } from "@opentelemetry/core";
import type { Instrumentation } from "@opentelemetry/instrumentation";
import {
  LogsExporterMetricsHelper,
  ProtobufLogsSerializer,
  ProtobufTraceSerializer,
  TraceExporterMetricsHelper,
} from "@opentelemetry/otlp-transformer";
import { type ResourceDetector, resourceFromAttributes } from "@opentelemetry/resources";
import { BatchLogRecordProcessor } from "@opentelemetry/sdk-logs";
import { NodeSDK } from "@opentelemetry/sdk-node";
import {
  BatchSpanProcessor,
  createAlwaysRecordSampler,
  ParentBasedSampler,
  TraceIdRatioBasedSampler,
} from "@opentelemetry/sdk-trace";

import {
  compactAttributes,
  type Env,
  getClient,
  type InitOptions,
  INSTRUMENTATION_SCOPE,
  resolveOptions,
  SDK_VERSION,
  setClient,
} from "../core";
import { OTEL_API_GLOBAL_KEY, RESOURCE_DETECTORS } from "./constants";
import { ServerClient } from "./libs/client";
import { createOtlpExporter } from "./libs/exporters";
import { registerProcessHandlers } from "./libs/process";
import { RouteLogRecordProcessor, ScopeSpanProcessor } from "./libs/processors";
import { ScopeStore } from "./libs/scope";

export interface InitServerParams {
  env: Env;
  instrumentations: () => Instrumentation[];
  options: InitOptions;
  resourceDetectors?: readonly ResourceDetector[];
}

const isOtelRegistered = () => {
  const registry: unknown = Reflect.get(globalThis, OTEL_API_GLOBAL_KEY);
  return (
    typeof registry === "object" &&
    registry !== null &&
    ("context" in registry || "trace" in registry)
  );
};

export const initServer = ({
  env,
  instrumentations,
  options,
  resourceDetectors = RESOURCE_DETECTORS,
}: InitServerParams): Instrumentation[] | null => {
  if (getClient() || env.OTEL_SDK_DISABLED?.trim().toLowerCase() === "true") {
    return null;
  }

  const resolved = resolveOptions({ env, options });

  if (!resolved) {
    return null;
  }

  if (isOtelRegistered()) {
    console.warn(
      "OpenPerf is off: another SDK, such as Sentry 8+, already set up OpenTelemetry. Initialize OpenPerf before it, or export OTLP from that setup to OpenPerf.",
    );
    return null;
  }

  const scopes = new ScopeStore();
  const spanProcessor = new BatchSpanProcessor({
    exporter: createOtlpExporter({
      componentType: "otlp_http_span_exporter",
      metricsHelper: TraceExporterMetricsHelper,
      serializer: ProtobufTraceSerializer,
      token: resolved.token,
      url: `${resolved.endpoint}/v1/traces`,
    }),
  });
  const logExporter = createOtlpExporter({
    componentType: "otlp_http_log_exporter",
    metricsHelper: LogsExporterMetricsHelper,
    serializer: ProtobufLogsSerializer,
    token: resolved.token,
    url: `${resolved.endpoint}/v1/logs`,
  });
  const errorProcessor = new BatchLogRecordProcessor({ exporter: logExporter });
  const logProcessor = new BatchLogRecordProcessor({ exporter: logExporter });

  const created = instrumentations();

  new NodeSDK({
    instrumentations: created,
    logRecordProcessors: [
      new RouteLogRecordProcessor({ errors: errorProcessor, logs: logProcessor }),
    ],
    metricReaders: [],
    resource: resourceFromAttributes(SDK_INFO),
    resourceDetectors: [
      ...resourceDetectors,
      {
        detect: () => {
          return {
            attributes: compactAttributes({
              [ATTR_DEPLOYMENT_ENVIRONMENT_NAME]: resolved.environment,
              [ATTR_SERVICE_NAME]: resolved.serviceName,
              [ATTR_SERVICE_VERSION]: resolved.release,
            }),
          };
        },
      },
    ],
    sampler: createAlwaysRecordSampler(
      new ParentBasedSampler({ root: new TraceIdRatioBasedSampler(resolved.tracesSampleRate) }),
    ),
    spanProcessors: [new ScopeSpanProcessor(scopes), spanProcessor],
  }).start();

  const client = new ServerClient({
    logger: logs.getLogger(INSTRUMENTATION_SCOPE, SDK_VERSION),
    processors: [spanProcessor, errorProcessor, logProcessor],
    scopes,
    tracer: trace.getTracer(INSTRUMENTATION_SCOPE, SDK_VERSION),
  });
  setClient(client);
  registerProcessHandlers(client);

  return created;
};
