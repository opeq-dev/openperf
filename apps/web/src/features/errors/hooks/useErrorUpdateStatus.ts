import type { MessageDescriptor } from "@lingui/core";
import { msg, plural } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { toastManager } from "@openperf/deft";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cluster } from "radashi";

import { errorUpdateStatus, matchOperation } from "@/libs/api";
import type { ErrorGroupStatus } from "@/libs/api";

import type { ErrorTriageTarget } from "../types";

const STATUS_UPDATE_BATCH_SIZE = 200;

const statusChangeDescriptions: Record<ErrorGroupStatus, MessageDescriptor> = {
  unresolved: msg`Back in the list. New events are tracked as usual.`,
  regressed: msg`Flagged as broken again after a fix.`,
  resolved: msg`A new event reopens it as regressed.`,
  archived: msg`Hidden from the list. New events are still recorded.`,
  ignored: msg`Hidden from the list. New events will be dropped.`,
};

const statusChangeTitles: Record<ErrorGroupStatus, (count: number) => MessageDescriptor> = {
  unresolved: (count) =>
    msg`${plural(count, { one: "# error reopened", other: "# errors reopened" })}`,
  regressed: (count) =>
    msg`${plural(count, { one: "# error regressed", other: "# errors regressed" })}`,
  resolved: (count) =>
    msg`${plural(count, { one: "# error resolved", other: "# errors resolved" })}`,
  archived: (count) =>
    msg`${plural(count, { one: "# error archived", other: "# errors archived" })}`,
  ignored: (count) => msg`${plural(count, { one: "# error ignored", other: "# errors ignored" })}`,
};

interface ErrorStatusChange {
  status: ErrorGroupStatus;
  targets: readonly ErrorTriageTarget[];
}

export const useErrorUpdateStatus = () => {
  const { t, i18n } = useLingui();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ targets, status }: ErrorStatusChange) =>
      Promise.all(
        cluster(
          targets.map((target) => target.id),
          STATUS_UPDATE_BATCH_SIZE,
        ).map((ids) => errorUpdateStatus({ body: { ids, status }, throwOnError: true })),
      ),
    onSuccess: async (_result, input) => {
      await queryClient.invalidateQueries(
        matchOperation("errorFindAll", "errorFindOne", "errorFindSeries", "releaseFindIssues"),
      );

      toastManager.add({
        id: "error-status",
        title: i18n._(statusChangeTitles[input.status](input.targets.length)),
        description: i18n._(statusChangeDescriptions[input.status]),
      });
    },
    meta: { errorTitle: t`Could not update status` },
  });
};
