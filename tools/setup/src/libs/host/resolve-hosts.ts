import { lookup } from "node:dns/promises";

export const resolveHosts = (hosts: string[]) =>
  Promise.all(
    hosts.map(async (host) => ({
      host,
      addresses: await lookup(host, { all: true }).then(
        (records) => records.map((record) => record.address),
        () => [],
      ),
    })),
  );
