import { useLingui } from "@lingui/react/macro";
import { toastManager } from "@openperf/deft";
import { useMutation } from "@tanstack/react-query";

import { matchOperation, projectUpdate, type ProjectUpdate } from "@/libs/api";

export const useProjectUpdate = (projectId: string, errors: "inline" | "toast" = "toast") => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (body: ProjectUpdate) => {
      const { data } = await projectUpdate({ path: { id: projectId }, body, throwOnError: true });
      return data;
    },
    onSuccess: (project) =>
      toastManager.add({
        id: `project-saved:${projectId}`,
        title: t`Project saved`,
        description: project.name,
      }),
    meta: {
      errorTitle: errors === "toast" ? t`Could not save project` : undefined,
      invalidates: matchOperation("projectFindAll"),
    },
  });
};
