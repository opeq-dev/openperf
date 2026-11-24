import type { RateLimiter } from "@openperf/server/http";
import type { ProjectKeyResolution } from "@openperf/server/ingest";
import { assignLogContext } from "@openperf/server/logging";
import { isCrawler, type RequestContext } from "@openperf/server/otlp";

import { authenticateProjectKey, type ProjectKeyResolver } from "../auth/project-key";
import { createJsonError } from "../http/create-json-error";
import { getRequestContext } from "../http/get-request-context";
import { warnUntrustedForwarding } from "../http/warn-untrusted-forwarding";

export interface AdmitRequestParams {
  deps: {
    ipLimiter: Pick<RateLimiter, "consume">;
    isTrustedProxy: (address: string) => boolean;
    limiter: Pick<RateLimiter, "consume">;
    resolveKey: ProjectKeyResolver;
  };
  request: Request;
  server: Pick<Bun.Server<undefined>, "requestIP">;
}

export interface AdmittedRequest {
  context: RequestContext;
  identity: ProjectKeyResolution;
  isCrawler: boolean;
}

export const admitRequest = async ({
  deps,
  request,
  server,
}: AdmitRequestParams): Promise<AdmittedRequest | Response> => {
  warnUntrustedForwarding({ request, server, isTrustedProxy: deps.isTrustedProxy });

  const context = getRequestContext({ request, server, isTrustedProxy: deps.isTrustedProxy });

  const addressRetryAfterMs = context.clientAddress
    ? await deps.ipLimiter.consume(`ip:${context.clientAddress}`)
    : null;

  if (addressRetryAfterMs !== null) {
    return createJsonError({
      status: 429,
      message: "Rate limit exceeded",
      request,
      retryAfterMs: addressRetryAfterMs,
    });
  }

  const identity = await authenticateProjectKey(request, deps.resolveKey);

  if (identity instanceof Response) {
    return identity;
  }

  assignLogContext({ projectId: identity.projectId });

  const retryAfterMs = await deps.limiter.consume(identity.projectId);

  if (retryAfterMs !== null) {
    return createJsonError({
      status: 429,
      message: "Rate limit exceeded",
      request,
      retryAfterMs,
    });
  }

  const isCrawlerRequest =
    identity.inboundFilters.includes("web_crawlers") &&
    request.headers.has("origin") &&
    isCrawler(context.userAgent);

  if (isCrawlerRequest) {
    assignLogContext({ crawler: true });
  }

  return { context, identity, isCrawler: isCrawlerRequest };
};
