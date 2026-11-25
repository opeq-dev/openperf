import { logger } from "@openperf/server/logging";

const log = logger.child({ module: "proxy-trust" });

interface WarnUntrustedForwardingParams {
  isTrustedProxy: (address: string) => boolean;
  request: Request;
  server: Pick<Bun.Server<undefined>, "requestIP">;
}

const warned = { done: false };

export const warnUntrustedForwarding = ({
  request,
  server,
  isTrustedProxy,
}: WarnUntrustedForwardingParams) => {
  if (warned.done || !request.headers.has("x-forwarded-for")) {
    return;
  }

  const peer = server.requestIP(request)?.address;

  if (!peer || isTrustedProxy(peer)) {
    return;
  }

  warned.done = true;
  log.warn(
    { peer },
    "Ignoring X-Forwarded-For from an address outside TRUSTED_PROXIES: if it is your proxy, every client shares its rate limit until you add it",
  );
};
