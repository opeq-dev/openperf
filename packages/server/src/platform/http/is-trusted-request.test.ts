import { describe, expect, it } from "vite-plus/test";

import { createProxyTrust } from "./create-proxy-trust";
import { isTrustedRequest } from "./is-trusted-request";

const isTrustedProxy = createProxyTrust("loopback,uniquelocal");

const ask = (socket: null | string, forwardedFor?: string) =>
  isTrustedRequest({
    isTrustedProxy,
    request: new Request("http://localhost/healthz", {
      headers: forwardedFor ? { "x-forwarded-for": forwardedFor } : {},
    }),
    server: {
      requestIP: () => (socket ? { address: socket, family: "IPv4", port: 1 } : null),
    },
  });

describe("isTrustedRequest", () => {
  it("should not trust a request a trusted proxy forwards for an outside client", () => {
    expect(ask("172.18.0.4", "198.51.100.7")).toBe(false);
  });

  it("should not trust a request that comes straight from an outside address", () => {
    expect(ask("198.51.100.7")).toBe(false);
  });
});
