import {
  readCount,
  readIsoTime,
  readOptionalText,
  readText,
  readTextList,
  type Row,
} from "../../../platform/clickhouse";
import { HANDLED_VALUES } from "../../constants";
import { type ErrorGroup, errorGroupSchema } from "./error-group-schema";

export const toErrorGroup = (row: Row): ErrorGroup =>
  errorGroupSchema.parse({
    id: readText(row.group_id),
    projectId: readText(row.project_id),
    fingerprint: readText(row.fingerprint),
    type: readText(row.type),
    message: readText(row.message),
    culprit: readOptionalText(row.culprit),
    level: readText(row.level),
    platform: readText(row.platform),
    status: readText(row.status),
    statusChangedAt: readIsoTime(row.status_changed_at),
    firstSeenAt: readIsoTime(row.first_seen),
    handled: HANDLED_VALUES[readText(row.handled)] ?? null,
    lastSeenAt: readIsoTime(row.last_seen),
    count: readCount(row.total),
    users: readCount(row.users),
    environments: readTextList(row.environments).toSorted(),
    services: readTextList(row.services).toSorted(),
  });
