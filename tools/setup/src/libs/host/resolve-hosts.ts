import { lookup } from "node:dns/promises";

const resolveHost = async (host: string) => {
  try {
    return (await lookup(host, { all: true })).map((record) => record.address);
  } catch {
    return [];
  }
};

export const resolveHosts = (hosts: string[]) => {
  return Promise.all(
    hosts.map(async (host) => {
      return { host, addresses: await resolveHost(host) };
    }),
  );
};
