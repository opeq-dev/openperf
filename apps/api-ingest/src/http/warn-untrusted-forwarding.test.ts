import { createProxyTrust } from "@openperf/server/http";
import { recordLogs } from "@openperf/server/logging/testing";
import { describe, expect, it } from "vite-plus/test";

import { warnUntrustedForwarding } from "./warn-untrusted-forwarding";

const isTrustedProxy = createProxyTrust("loopback");

const receive = (peer: string, forwardedFor?: string) =>
  warnUntrustedForwarding({
    isTrustedProxy,
    request: new Request("http://localhost/v1/traces", {
      headers: forwardedFor ? { "x-forwarded-for": forwardedFor } : {},
    }),
    server: { requestIP: () => ({ address: peer, family: "IPv4", port: 1 }) },
  });

describe("warnUntrustedForwarding", () => {
  it("should warn once, and only when an address outside the trusted proxies forwards for a client", () => {
    const readLogs = recordLogs();

    receive("127.0.0.1", "198.51.100.7");
    receive("10.0.0.5");
    expect(readLogs()).toEqual([]);

    receive("10.0.0.5", "198.51.100.7");
    receive("10.0.0.6", "198.51.100.8");
    expect(readLogs()).toMatchObject([{ peer: "10.0.0.5", module: "proxy-trust" }]);
  });
});
