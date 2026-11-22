import type { QueryParameters } from "../../clickhouse-connection";
import { KEY_VERSION } from "./constants";

interface BuildCacheKeyParams {
  parameters: QueryParameters;
  sql: string;
  versions?: readonly string[] | undefined;
}

export const buildCacheKey = ({ sql, parameters, versions = [] }: BuildCacheKeyParams) =>
  `read:v${KEY_VERSION}:${Bun.SHA256.hash(JSON.stringify([sql, Object.entries(parameters).toSorted(([a], [b]) => (a < b ? -1 : 1)), versions]), "hex")}`;
