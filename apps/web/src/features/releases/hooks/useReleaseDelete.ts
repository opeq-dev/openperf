import { useLingui } from "@lingui/react/macro";
import { toastManager } from "@openperf/deft";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { matchOperation, releaseRemove } from "@/libs/api";

export const useReleaseDelete = () => {
  const { t } = useLingui();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => releaseRemove({ path: { id }, throwOnError: true }),
    onSuccess: async (_result, id) => {
      queryClient.removeQueries({ queryKey: [{ path: { id } }] });

      await queryClient.invalidateQueries(
        matchOperation(
          "releaseFindAll",
          "releaseFindOne",
          "releaseFindHealth",
          "releaseFindVersions",
          "releaseLookup",
          "errorReleaseFindReleases",
        ),
      );

      toastManager.add({
        title: t`Release deleted`,
        description: t`Its deploys were removed. Telemetry is kept.`,
      });
    },
    meta: { errorTitle: t`Could not delete release` },
  });
};
