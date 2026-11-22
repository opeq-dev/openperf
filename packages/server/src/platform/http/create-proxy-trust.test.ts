import { describe, expect, it } from "vite-plus/test";

import { createProxyTrust } from "./create-proxy-trust";

describe("createProxyTrust", () => {
  it.each([
    { proxies: "loopback", address: "127.8.9.10", trusted: true },
    { proxies: "loopback", address: "::1", trusted: true },
    { proxies: "loopback", address: "::ffff:127.0.0.1", trusted: true },
    { proxies: "uniquelocal", address: "172.20.0.1", trusted: true },
    { proxies: "uniquelocal", address: "fd00::1", trusted: true },
    { proxies: "uniquelocal", address: "8.8.8.8", trusted: false },
    { proxies: " 203.0.113.7 , 198.51.100.0/24 ", address: "203.0.113.7", trusted: true },
    { proxies: " 203.0.113.7 , 198.51.100.0/24 ", address: "198.51.100.42", trusted: true },
    { proxies: " 203.0.113.7 , 198.51.100.0/24 ", address: "198.51.101.1", trusted: false },
    { proxies: "loopback", address: "localhost", trusted: false },
  ])("should trust $address behind $proxies: $trusted", ({ proxies, address, trusted }) => {
    expect(createProxyTrust(proxies)(address)).toBe(trusted);
  });
});
