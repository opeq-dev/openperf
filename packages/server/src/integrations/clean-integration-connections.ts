import { lt } from "drizzle-orm";

import { type Database, integrationConnection } from "../platform/postgres";

interface CleanIntegrationConnectionsParams {
  database: Database;
  now?: Date;
}

export const cleanIntegrationConnections = async (params: CleanIntegrationConnectionsParams) => {
  const removed = await params.database
    .delete(integrationConnection)
    .where(lt(integrationConnection.expiresAt, params.now ?? new Date()))
    .returning({ id: integrationConnection.id });

  return removed.length;
};
