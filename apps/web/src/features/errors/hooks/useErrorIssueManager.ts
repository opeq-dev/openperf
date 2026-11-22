import { useLingui } from "@lingui/react/macro";
import { toastManager } from "@openperf/deft";
import { useMutation } from "@tanstack/react-query";

import { useIssueIntegrations } from "@/features/issues/hooks";
import { useOrganizationRole } from "@/features/organizations/hooks";
import {
  errorCreateIssue,
  type ErrorGroupDetail,
  type ErrorIssueCreate,
  errorRemoveIssue,
  matchOperation,
} from "@/libs/api";

export const useErrorIssueManager = (error: Pick<ErrorGroupDetail, "id" | "issue">) => {
  const { t } = useLingui();
  const { data: integrations } = useIssueIntegrations();
  const { canManage } = useOrganizationRole();

  const create = useMutation({
    mutationFn: async (body: ErrorIssueCreate) => {
      const { data } = await errorCreateIssue({ path: { id: error.id }, body, throwOnError: true });
      return data;
    },
    onSuccess: (issue) => {
      toastManager.add({
        title: t`Issue ${issue.identifier} created`,
        description: t`Linked to this error.`,
        actionProps: {
          children: t`Open`,
          onClick: () => window.open(issue.url, "_blank", "noreferrer"),
        },
      });
    },
    meta: {
      errorTitle: t`Could not create the issue`,
      invalidates: matchOperation("errorFindOne"),
    },
  });

  const unlink = useMutation({
    mutationFn: async () => {
      const { data } = await errorRemoveIssue({ path: { id: error.id }, throwOnError: true });
      return data;
    },
    onSuccess: () => {
      toastManager.add({
        title: t`Issue unlinked`,
        description: t`The issue is no longer linked to this error.`,
      });
    },
    meta: {
      errorTitle: t`Could not unlink the issue`,
      invalidates: matchOperation("errorFindOne"),
    },
  });

  return {
    canCreate: canManage && !error.issue && Boolean(integrations?.length),
    canUnlink: canManage && Boolean(error.issue),
    create,
    unlink,
  };
};
