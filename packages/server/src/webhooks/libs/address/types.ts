import type { LookupAddress } from "node:dns";

export type LookupHost = (
  hostname: string,
  options: { all: true },
) => Promise<readonly LookupAddress[]>;
