import { readClientAddress } from "@openperf/server/http";
import type { RequestContext } from "@openperf/server/otlp";

interface GetRequestContextParams {
  isTrustedProxy: (address: string) => boolean;
  request: Request;
  server: Pick<Bun.Server<undefined>, "requestIP">;
}

export const getRequestContext = (params: GetRequestContextParams): RequestContext => ({
  clientAddress: readClientAddress(params),
  userAgent: params.request.headers.get("user-agent"),
});
