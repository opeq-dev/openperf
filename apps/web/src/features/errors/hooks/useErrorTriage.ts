import { useLingui } from "@lingui/react/macro";

import { useBulkActions } from "@/hooks";

import { getErrorActions } from "../libs";
import type { ErrorTriageTarget } from "../types";
import { useErrorUpdateStatus } from "./useErrorUpdateStatus";

interface UseErrorTriageParams {
  rows?: readonly ErrorTriageTarget[];
  scopeKey?: string;
  target?: ErrorTriageTarget;
}

export const useErrorTriage = ({ rows = [], scopeKey, target }: UseErrorTriageParams = {}) => {
  const { i18n } = useLingui();
  const updateStatus = useErrorUpdateStatus();

  return useBulkActions({
    items: rows,
    getId: (group) => group.id,
    scopeKey,
    actions: (targets) => getErrorActions(target ? [target] : targets, i18n),
    pending: updateStatus.isPending,
    onRun: ({ action, items, done }) =>
      updateStatus.mutate({ targets: items, status: action.id }, { onSuccess: done }),
  });
};

export type ErrorTriage = ReturnType<typeof useErrorTriage>;
