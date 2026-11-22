import { BlockList, isIP } from "node:net";

const namedRanges: Record<string, readonly string[]> = {
  loopback: ["127.0.0.0/8", "::1/128"],
  linklocal: ["169.254.0.0/16", "fe80::/10"],
  uniquelocal: ["10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "fc00::/7"],
};

const toFamily = (address: string) => (isIP(address) === 6 ? "ipv6" : "ipv4");

const unmapIpv4 = (address: string) => address.replace(/^::ffff:(?=\d+\.\d+\.\d+\.\d+$)/iu, "");

export const createProxyTrust = (value: string) => {
  const trusted = new BlockList();

  value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .flatMap((entry) => namedRanges[entry] ?? [entry])
    .forEach((range) => {
      const [address = "", prefix] = range.split("/");

      if (prefix === undefined) {
        trusted.addAddress(address, toFamily(address));
      } else {
        trusted.addSubnet(address, Number(prefix), toFamily(address));
      }
    });

  return (address: string) => {
    const plain = unmapIpv4(address);
    return isIP(plain) !== 0 && trusted.check(plain, toFamily(plain));
  };
};
