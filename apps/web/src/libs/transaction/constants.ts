import { msg } from "@lingui/core/macro";

export const HTTP_METHOD_PREFIX = /^([A-Z_]+) (\/.*)$/u;

export const opLabels: Readonly<Record<string, string>> = {
  pageload: "page.load",
  navigation: "page.nav",
  "rpc.server": "rpc",
  "queue.process": "queue",
};

export const unnamedTransactionLabel = msg`(unnamed)`;
