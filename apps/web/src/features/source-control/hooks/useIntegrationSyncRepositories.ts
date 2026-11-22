import { plural } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { toastManager } from "@openperf/deft";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { integrationRepositoriesQueryKey, integrationSyncRepositories } from "@/libs/api";

export const useIntegrationSyncRepositories = (integrationId: string) => {
  const { t } = useLingui();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { data } = await integrationSyncRepositories({
        path: { id: integrationId },
        throwOnError: true,
      });

      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(
        integrationRepositoriesQueryKey({ path: { id: integrationId } }),
        data,
      );

      toastManager.add({
        id: `sync-repositories:${integrationId}`,
        title: t`Repositories synced`,
        description: t`${plural(data.length, { one: "# repository available", other: "# repositories available" })}`,
      });
    },
    meta: { errorTitle: t`Could not sync the repositories` },
  });
};
