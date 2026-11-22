import { describe, expect, it } from "vite-plus/test";

import { createProxyTrust } from "./create-proxy-trust";
import { readClientAddress } from "./read-client-address";

const readClient = (socket: null | string, forwardedFor?: string) =>
  readClientAddress({
    request: new Request("http://localhost", {
      headers: forwardedFor ? { "x-forwarded-for": forwardedFor } : {},
    }),
    server: { requestIP: () => (socket ? { address: socket, family: "IPv4", port: 1 } : null) },
    isTrustedProxy: createProxyTrust("loopback, 10.0.0.0/8"),
  });

describe("readClientAddress", () => {
  it.each([
    {
      name: "the first untrusted hop behind trusted proxies",
      socket: "127.0.0.1",
      forwardedFor: "198.51.100.9, 203.0.113.7, 10.0.0.2",
      client: "203.0.113.7",
    },
    {
      name: "the socket of an untrusted peer",
      socket: "203.0.113.7",
      forwardedFor: "1.2.3.4",
      client: "203.0.113.7",
    },
    {
      name: "the last hop when every hop is trusted",
      socket: "127.0.0.1",
      forwardedFor: "10.0.0.3",
      client: "10.0.0.3",
    },
    {
      name: "the socket without a forwarded header",
      socket: "203.0.113.7",
      forwardedFor: undefined,
      client: "203.0.113.7",
    },
    {
      name: "nothing without a socket address",
      socket: null,
      forwardedFor: "203.0.113.7",
      client: null,
    },
  ])("should report $name", ({ socket, forwardedFor, client }) => {
    expect(readClient(socket, forwardedFor)).toBe(client);
  });
});
