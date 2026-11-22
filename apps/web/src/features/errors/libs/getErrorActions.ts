import type { I18n } from "@lingui/core";
import { msg, plural } from "@lingui/core/macro";
import type { DialogConfirmContent } from "@openperf/deft";
import { IconArchive, IconBellOff, IconCircleCheck, IconRotate } from "@tabler/icons-react";

import type { BulkAction } from "@/hooks";
import type { ErrorGroupStatus } from "@/libs/api";

import type { ErrorTriageTarget } from "../types";

export type ErrorAction = BulkAction<ErrorGroupStatus, ErrorActionConfirm>;

interface ErrorActionConfirm extends DialogConfirmContent {
  confirmLabel: string;
  description: string;
  groups?: readonly ErrorTriageTarget[];
  title: string;
}

const getActions = (i18n: I18n): Record<Exclude<ErrorGroupStatus, "regressed">, ErrorAction> => ({
  resolved: {
    id: "resolved",
    label: i18n._(msg`Resolve`),
    icon: IconCircleCheck,
    variant: "primary",
  },
  unresolved: {
    id: "unresolved",
    label: i18n._(msg`Reopen`),
    icon: IconRotate,
    variant: "default",
  },
  archived: {
    id: "archived",
    label: i18n._(msg`Archive`),
    icon: IconArchive,
    variant: "default",
    confirm: {
      title: i18n._(msg`Archive these errors?`),
      description: i18n._(
        msg`Archived errors are hidden from the list, but new events are still recorded. Filter by the Archived status to find or reopen them.`,
      ),
      confirmLabel: i18n._(msg`Archive`),
    },
  },
  ignored: {
    id: "ignored",
    label: i18n._(msg`Ignore`),
    icon: IconBellOff,
    variant: "default",
    confirm: {
      title: i18n._(msg`Ignore these errors?`),
      description: i18n._(
        msg`Ignored errors are hidden from the list and their new events are dropped, so they won't come back on their own. Filter by the Ignored status to find or reopen them.`,
      ),
      confirmLabel: i18n._(msg`Ignore`),
    },
  },
});

interface WithConfirmParams {
  action: ErrorAction;
  i18n: I18n;
  targets: readonly ErrorTriageTarget[];
}

const withConfirm = ({ action, targets, i18n }: WithConfirmParams): ErrorAction => {
  if (!action.confirm) {
    return action;
  }

  return {
    ...action,
    confirm: {
      ...action.confirm,
      description:
        targets.length < 2
          ? action.confirm.description
          : i18n._(
              msg`${plural(targets.length, { one: "# error selected.", other: "# errors selected." })} ${action.confirm.description}`,
            ),
      groups: targets,
    },
  };
};

export const getErrorActions = (
  targets: readonly ErrorTriageTarget[],
  i18n: I18n,
): ErrorAction[] => {
  const actions = getActions(i18n);
  const statuses = new Set(targets.map((target) => target.status));
  const open = [...statuses].filter((status) => ["regressed", "unresolved"].includes(status));
  const closed = statuses.size > 0 && open.length === 0;
  const primary = closed ? "unresolved" : "resolved";

  const hidden = new Set<ErrorGroupStatus>([
    primary,
    ...(closed ? (["resolved"] as const) : []),
    ...(statuses.size > 0 && open.length === statuses.size ? (["unresolved"] as const) : []),
    ...(statuses.size === 1 ? statuses : []),
  ]);

  return [
    actions[primary],
    ...Object.values(actions).filter((action) => !hidden.has(action.id)),
  ].map((action) => withConfirm({ action, targets, i18n }));
};
