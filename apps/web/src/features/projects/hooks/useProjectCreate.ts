import { useLingui } from "@lingui/react/macro";
import { toastManager } from "@openperf/deft";
import { useMutation } from "@tanstack/react-query";

import { matchOperation, projectCreate, type ProjectFramework, type ProjectType } from "@/libs/api";

export const useProjectCreate = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (input: {
      framework?: ProjectFramework | undefined;
      name: string;
      type: ProjectType;
    }) => {
      const { data } = await projectCreate({ body: input, throwOnError: true });
      return data;
    },
    onSuccess: (project) =>
      toastManager.add({ title: t`Project created`, description: project.name }),
    meta: {
      errorTitle: t`Could not create project`,
      invalidates: matchOperation("projectFindAll"),
    },
  });
};
