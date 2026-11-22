import { readText, type Row } from "../../../platform/clickhouse";
import { getReleaseKey } from "./get-release-key";

export const readReleaseKey = (row: Row) =>
  getReleaseKey({ projectId: readText(row.project_id), version: readText(row.version) });
