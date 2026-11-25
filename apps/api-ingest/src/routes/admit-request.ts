import type { ProjectKeyResolution } from "@openperf/server/ingest";
import { assignLogContext } from "@openperf/server/logging";
import { isCrawler, type RequestContext } from "@openperf/server/otlp";

import { authenticateProjectKey, type ProjectKeyResolver } from "../auth/project-key";
import { createJsonError } from "../http/create-json-error";
import { getRequestContext } from "../http/get-request-context";
import { warnUntrustedForwarding } from "../http/warn-untrusted-forwarding";

export interface AdmitRequestParams {
  deps: {
    authFailLimiter?: RequestLimiter | undefined;
    ipLimiter: RequestLimiter;
    isTrustedProxy: (address: string) => boolean;
    limiter: RequestLimiter;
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

export interface RequestLimiter {
  consume: (key: string, amount?: number) => null | number | Promise<null | number>;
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

  const authRetryAfterMs =
    deps.authFailLimiter && context.clientAddress
      ? await deps.authFailLimiter.consume(`auth:${context.clientAddress}`, 0)
      : null;

  if (authRetryAfterMs !== null) {
    return createJsonError({
      status: 429,
      message: "Too many failed authentication attempts",
      request,
      retryAfterMs: authRetryAfterMs,
    });
  }

  const identity = await authenticateProjectKey(request, deps.resolveKey);

  if (identity instanceof Response) {
    if (identity.status === 401 && deps.authFailLimiter && context.clientAddress) {
      await deps.authFailLimiter.consume(`auth:${context.clientAddress}`, 1);
    }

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
