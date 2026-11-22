import type { ClickhouseConnection } from "../platform/clickhouse";
import { AUDIT_EVENTS_TABLE } from "./constants";

interface DeleteOrganizationAuditEventsParams {
  clickhouse: Pick<ClickhouseConnection, "command">;
  organizationId: string;
}

export const deleteOrganizationAuditEvents = ({
  clickhouse,
  organizationId,
}: DeleteOrganizationAuditEventsParams) =>
  clickhouse.command(
    `DELETE FROM ${AUDIT_EVENTS_TABLE} WHERE organization_id = {organizationId:String}`,
    { organizationId },
  );
