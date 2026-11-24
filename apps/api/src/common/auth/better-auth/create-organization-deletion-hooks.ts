import type { Cache } from "@openperf/server/cache";
import type { Database } from "@openperf/server/postgres";

import { getOrganizationLogoPrefix, type ImageStorageService } from "../../images";
import type { JobQueueService } from "../../jobs";
import { purgeOrganization } from "./purge-organization";

interface CreateOrganizationDeletionHooksParams {
  cache: Pick<Cache, "delete">;
  database: Database;
  images: Pick<ImageStorageService, "deleteAll">;
  jobs: Pick<JobQueueService, "send">;
}

export const createOrganizationDeletionHooks = ({
  cache,
  database,
  images,
  jobs,
}: CreateOrganizationDeletionHooksParams) => {
  return {
    beforeDeleteOrganization: async (data: { organization: { id: string } }) =>
      purgeOrganization({ cache, database, jobs, organizationId: data.organization.id }),
    afterDeleteOrganization: async (data: { organization: { id: string } }) =>
      images.deleteAll({ prefix: getOrganizationLogoPrefix(data.organization.id) }),
  };
};
