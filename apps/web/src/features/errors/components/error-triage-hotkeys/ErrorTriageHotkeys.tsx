import type { AppHotkeyId } from "@tanstack/react-hotkeys";

import { useAppHotkey } from "@/hooks";

import type { ErrorTriage } from "../../hooks";
import type { ErrorAction } from "../../libs";
import type { ErrorTriageTarget } from "../../types";
import { ErrorTriageDialog } from "../error-triage-dialog";

const actionHotkeys: Record<ErrorAction["id"], AppHotkeyId> = {
  resolved: "error.status",
  unresolved: "error.status",
  regressed: "error.status",
  archived: "error.archive",
  ignored: "error.ignore",
};

interface ErrorTriageHotkeysProps {
  error: ErrorTriageTarget;
  triage: ErrorTriage;
}

export const ErrorTriageHotkeys = ({ error, triage }: ErrorTriageHotkeysProps) => {
  const bindHotkey = (id: AppHotkeyId) => {
    const action = triage.actions.find((item) => actionHotkeys[item.id] === id);

    return {
      id,
      enabled: Boolean(action) && !triage.pending,
      onTrigger: () => {
        if (action) {
          triage.trigger(action, [error]);
        }
      },
    };
  };

  useAppHotkey(bindHotkey("error.status"));
  useAppHotkey(bindHotkey("error.archive"));
  useAppHotkey(bindHotkey("error.ignore"));

  return <ErrorTriageDialog triage={triage} />;
};
