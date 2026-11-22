import {
  cleanIntegrationConnections,
  findCodeIntegration,
  IntegrationError,
  integrationQueues,
  type Integrations,
  registerWebhooks,
  type RepositorySyncJob,
  syncRepositories,
} from "@openperf/server/integrations";
import { logger } from "@openperf/server/logging";
import { type createBoss, type Database, handleJobs, sendJob } from "@openperf/server/postgres";

interface RegisterIntegrationWorkersParams {
  apiOrigin: string;
  boss: ReturnType<typeof createBoss>;
  database: Database;
  integrations: Integrations;
}

const log = logger.child({ module: "integration-workers" });

const isFinalFailure = (error: unknown) =>
  error instanceof IntegrationError && (error.kind === "permanent" || error.kind === "rejected");

export const registerIntegrationWorkers = async (params: RegisterIntegrationWorkersParams) => {
  await Promise.all([
    params.boss.work(
      integrationQueues.maintenance,
      handleJobs(() => cleanIntegrationConnections({ database: params.database })),
    ),
    params.boss.work(
      integrationQueues.repositorySync,
      handleJobs<RepositorySyncJob>(async (job) => {
        const target = await findCodeIntegration({
          database: params.database,
          integrations: params.integrations,
          integrationId: job.data.integrationId,
          organizationId: job.data.organizationId,
        });

        if (!target?.code) {
          return;
        }

        try {
          await syncRepositories({
            database: params.database,
            code: target.code,
            found: target.found,
          });
        } catch (error) {
          if (!isFinalFailure(error)) {
            throw error;
          }

          log.warn(
            { integrationId: target.found.id, err: error },
            "Could not sync the integration repositories",
          );
        }
      }),
    ),
    params.boss.work(
      integrationQueues.webhookRegistration,
      handleJobs(() => {
        return registerWebhooks({ apiOrigin: params.apiOrigin, integrations: params.integrations });
      }),
    ),
  ]);

  await sendJob({ boss: params.boss, name: integrationQueues.webhookRegistration, data: {} });
};
