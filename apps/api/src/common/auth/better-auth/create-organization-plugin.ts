import type { Cache } from "@openperf/server/cache";
import type { ClickhouseConnection } from "@openperf/server/clickhouse";
import { emailQueues, type EmailSendJob } from "@openperf/server/email";
import type { Database } from "@openperf/server/postgres";
import { organization } from "better-auth/plugins";

import type { Environment } from "../../../config";
import type { ImageStorageService } from "../../images";
import type { JobQueueService } from "../../jobs";
import { createOrganizationAuditHooks } from "./audit";
import { buildInvitationEmail } from "./build-invitation-email";
import { createOrganizationDeletionHooks } from "./create-organization-deletion-hooks";
import { rejectOrganizationInput } from "./reject-organization-input";

export interface CreateOrganizationPluginParams {
  cache: Pick<Cache, "delete">;
  clickhouse: Pick<ClickhouseConnection, "command" | "insert">;
  database: Database;
  environment: Environment;
  images: Pick<ImageStorageService, "deleteAll">;
  jobs: Pick<JobQueueService, "send">;
}

export const createOrganizationPlugin = ({
  cache,
  clickhouse,
  database,
  environment,
  images,
  jobs,
}: CreateOrganizationPluginParams) => {
  return organization({
    organizationLimit: 10,
    organizationHooks: {
      ...createOrganizationAuditHooks({ clickhouse }),
      ...createOrganizationDeletionHooks({ cache, database, images, jobs }),
      beforeCreateOrganization: rejectOrganizationInput,
      beforeUpdateOrganization: rejectOrganizationInput,
    },
    sendInvitationEmail: async (data) => {
      await jobs.send({
        name: emailQueues.send,
        data: {
          message: {
            to: data.email,
            ...(await buildInvitationEmail({
              appOrigin: environment.APP_DASHBOARD_ORIGIN,
              invitationId: data.id,
              inviterName: data.inviter.user.name,
              organizationName: data.organization.name,
              organizationSlug: data.organization.slug,
              role: data.role,
            })),
          },
        } satisfies EmailSendJob,
      });
    },
  });
};
