import type { RateLimiter } from "@openperf/server/http";

import type { ProjectKeyResolver } from "../auth/project-key";
import { createOtlpSuccess } from "../http/create-otlp-success";
import { decompressBody } from "../http/decompress-body";
import type { IngestDeduplicator } from "../idempotency/ingest-deduplicator";
import type { IngestService } from "../ingest/ingest.service";
import { admitRequest } from "./admit-request";
import { mapIngestError } from "./map-ingest-error";

export interface RouteDeps {
  deduplicator: Pick<IngestDeduplicator, "isDuplicate" | "remember" | "toKey">;
  ingest: Pick<IngestService, "ingestLogs" | "ingestTraces">;
  ipLimiter: Pick<RateLimiter, "consume">;
  isTrustedProxy: (address: string) => boolean;
  limiter: Pick<RateLimiter, "consume">;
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

      const body = await decompressBody(request, deps.maxBodyBytes);

      const duplicateKey = deps.deduplicator.toKey({ body, projectId: identity.projectId, signal });

      if (await deps.deduplicator.isDuplicate(duplicateKey)) {
        return createOtlpSuccess({ request, signal });
      }

      const payload = {
        projectId: identity.projectId,
        filteredQueryParams: identity.filteredQueryParams,
        inboundFilters: identity.inboundFilters,
        body,
        contentType: request.headers.get("content-type") ?? "application/json",
        context,
      };

      const rejected =
        signal === "logs"
          ? (await deps.ingest.ingestLogs(payload)).rejectedLogRecords
          : (await deps.ingest.ingestTraces(payload)).rejectedSpans;

      await deps.deduplicator.remember(duplicateKey);

      return createOtlpSuccess({ request, signal, rejected });
    } catch (error) {
      return mapIngestError(error, request);
    }
  };
};
