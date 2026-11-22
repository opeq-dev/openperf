import { readText, type Row } from "../../../platform/clickhouse";
import type { DomainEndpoint } from "./domain-detail-schema";
import { toDependencyStats } from "./to-dependency-stats";

export const toDomainEndpoint = (row: Row, windowMinutes: number): DomainEndpoint => ({
  description: readText(row.description),
  ...toDependencyStats(row, windowMinutes),
});
