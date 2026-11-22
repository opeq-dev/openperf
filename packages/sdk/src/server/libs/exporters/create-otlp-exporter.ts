import {
  CompressionAlgorithm,
  getSharedConfigurationDefaults,
  OTLPExporterBase,
} from "@opentelemetry/otlp-exporter-base";
import {
  createOtlpHttpExportDelegate,
  httpAgentFactoryFromOptions,
} from "@opentelemetry/otlp-exporter-base/node-http";
import type { IExporterMetricsHelper, ISerializer } from "@opentelemetry/otlp-transformer";

export interface CreateOtlpExporterParams<Items, Response> {
  componentType: string;
  metricsHelper: IExporterMetricsHelper<Items>;
  serializer: ISerializer<Items, Response>;
  token: string;
  url: string;
}

export const createOtlpExporter = <Items, Response>({
  componentType,
  metricsHelper,
  serializer,
  token,
  url,
}: CreateOtlpExporterParams<Items, Response>): OTLPExporterBase<Items> => {
  return new OTLPExporterBase(
    createOtlpHttpExportDelegate(
      {
        ...getSharedConfigurationDefaults(),
        agentFactory: httpAgentFactoryFromOptions({ keepAlive: true }),
        compression: CompressionAlgorithm.GZIP,
        headers: () => {
          return Promise.resolve({
            authorization: `Bearer ${token}`,
            "content-type": "application/x-protobuf",
          });
        },
        url,
      },
      serializer,
      componentType,
      metricsHelper,
      undefined,
    ),
  );
};
