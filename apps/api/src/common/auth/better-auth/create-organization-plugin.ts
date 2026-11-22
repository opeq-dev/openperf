import type { ClickhouseConnection } from "@openperf/server/clickhouse";
import { emailQueues, type EmailSendJob } from "@openperf/server/email";
import { organization } from "better-auth/plugins";

import type { Environment } from "../../../config";
import type { JobQueueService } from "../../jobs";
import { createOrganizationAuditHooks } from "./audit";
import { buildInvitationEmail } from "./build-invitation-email";
import { rejectOrganizationInput } from "./reject-organization-input";

interface CreateOrganizationPluginParams {
  clickhouse: Pick<ClickhouseConnection, "command" | "insert">;
  environment: Environment;
  jobs: Pick<JobQueueService, "send">;
}

export const createOrganizationPlugin = ({
  clickhouse,
  environment,
  jobs,
}: CreateOrganizationPluginParams) => {
  return organization({
    organizationLimit: 10,
    organizationHooks: {
      ...createOrganizationAuditHooks({ clickhouse }),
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
