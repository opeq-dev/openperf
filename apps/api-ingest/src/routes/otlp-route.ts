import type { ProjectKeyResolver } from "../auth/project-key";
import { createOtlpSuccess } from "../http/create-otlp-success";
import type { InFlightBytes } from "../http/in-flight-bytes";
import { createRequestKey } from "../idempotency/create-request-key";
import type { IngestService } from "../ingest/ingest-service";
import { admitRequest, type RequestLimiter } from "./admit-request";
import { mapIngestError } from "./map-ingest-error";
import { withRequestBody } from "./with-request-body";

export interface RouteDeps {
  authFailLimiter?: RequestLimiter | undefined;
  deduplicates: boolean;
  inFlight?: InFlightBytes | undefined;
  ingest: Pick<IngestService, "ingestLogs" | "ingestTraces">;
  ipLimiter: RequestLimiter;
  isTrustedProxy: (address: string) => boolean;
  limiter: RequestLimiter;
  maxBodyBytes: number;
  resolveKey: ProjectKeyResolver;
}

export const otlpRoute = (deps: RouteDeps, signal: "logs" | "traces") => {
  return async (
    request: Request,
    server: Pick<Bun.Server<undefined>, "requestIP">,
  ): Promise<Response> => {
    try {
      const admitted = await admitRequest({ deps, request, server });

      if (admitted instanceof Response) {
        return admitted;
      }

      const { context, identity } = admitted;

      if (admitted.isCrawler) {
        return createOtlpSuccess({ request, signal });
      }

      return await withRequestBody({
        request,
        maxBodyBytes: deps.maxBodyBytes,
        inFlight: deps.inFlight,
        handle: async (body) => {
          const payload = {
            projectId: identity.projectId,
            filteredQueryParams: identity.filteredQueryParams,
            inboundFilters: identity.inboundFilters,
            body,
            contentType: request.headers.get("content-type") ?? "application/json",
            context,
            key: deps.deduplicates
              ? createRequestKey({ body, projectId: identity.projectId, signal })
              : undefined,
          };

          const rejected =
            signal === "logs"
              ? (await deps.ingest.ingestLogs(payload)).rejectedLogRecords
              : (await deps.ingest.ingestTraces(payload)).rejectedSpans;

          return createOtlpSuccess({ request, signal, rejected });
        },
      });
    } catch (error) {
      return mapIngestError(error, request);
    }
  };
};
