import { useLingui } from "@lingui/react/macro";
import { toastManager } from "@openperf/deft";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";

import { projectRemove, type ProjectSummary } from "@/libs/api";

export const useProjectDelete = () => {
  const { t } = useLingui();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (project: ProjectSummary) => {
      const { data } = await projectRemove({ path: { id: project.id }, throwOnError: true });
      return data;
    },
    onSuccess: async (_, project) => {
      toastManager.add({
        title: t`Project deleted`,
        description: project.demo
          ? t`Its sample data is deleted.`
          : t`Its DSN no longer accepts telemetry.`,
      });
      await navigate({
        from: "/$organizationSlug",
        to: "/$organizationSlug/settings/organization/projects",
        replace: true,
      });
      await queryClient.invalidateQueries();
    },
    meta: {
      errorTitle: t`Could not delete project`,
    },
  });
};
