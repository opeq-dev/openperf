import { describe, expect, it } from "bun:test";

import { resolveWebhookHost } from "./resolve-webhook-host";

const resolve = (address: string) =>
  resolveWebhookHost({
    url: "https://hooks.example.com/openperf",
    lookup: () => Promise.resolve([{ address, family: address.includes(":") ? 6 : 4 }]),
  });

describe("resolveWebhookHost", () => {
  it.each([
    "127.0.0.1",
    "10.1.2.3",
    "172.31.255.255",
    "192.168.0.10",
    "169.254.169.254",
    "100.64.0.1",
    "0.0.0.0",
    "224.0.0.1",
    "255.255.255.255",
    "::1",
    "::",
    "fe80::1",
    "fd00::1",
    "ff02::1",
    "::ffff:127.0.0.1",
    "2002:7f00:1::",
    "2001:0:4136:e378::1",
    "64:ff9b::7f00:1",
  ])("should block the non-public address %s", async (address) => {
    expect((await resolve(address)).blocked).toBe(address);
  });

  it.each(["8.8.8.8", "172.32.0.1", "2606:4700:4700::1111", "2a00:1450:4001::200e"])(
    "should allow the public address %s",
    async (address) => {
      expect(await resolve(address)).toEqual({
        hostname: "hooks.example.com",
        address,
        blocked: undefined,
      });
    },
  );

  it("should block the host when any of its addresses is not public", async () => {
    const host = await resolveWebhookHost({
      url: "https://hooks.example.com",
      lookup: () =>
        Promise.resolve([
          { address: "93.184.216.34", family: 4 },
          { address: "10.0.0.5", family: 4 },
        ]),
    });

    expect(host.blocked).toBe("10.0.0.5");
  });

  it("should refuse a host that resolves to no address", async () => {
    await expect(
      resolveWebhookHost({
        url: "https://hooks.example.com/openperf",
        lookup: () => Promise.resolve([]),
      }),
    ).rejects.toThrow("hooks.example.com has no addresses");
  });
});
