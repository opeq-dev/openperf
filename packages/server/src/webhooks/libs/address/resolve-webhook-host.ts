import ipaddr from "ipaddr.js";

import type { LookupHost } from "./types";

interface ResolveWebhookHostParams {
  lookup: LookupHost;
  url: string;
}

export const resolveWebhookHost = async (params: ResolveWebhookHostParams) => {
  const hostname = new URL(params.url).hostname.replaceAll(/^\[|\]$/gu, "");
  const addresses = await params.lookup(hostname, { all: true });
  const [first] = addresses;

  if (!first) {
    throw new Error(`${hostname} has no addresses`);
  }

  return {
    hostname,
    address: first.address,
    blocked: addresses.find((entry) => ipaddr.process(entry.address).range() !== "unicast")
      ?.address,
  };
};
