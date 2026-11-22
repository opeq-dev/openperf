import { DialogConfirm } from "@openperf/deft";
import { Link } from "@tanstack/react-router";

import { cn } from "@/libs/tailwind";

import type { ErrorTriage } from "../../hooks";

interface ErrorTriageDialogProps {
  triage: ErrorTriage;
}

export const ErrorTriageDialog = ({ triage }: ErrorTriageDialogProps) => (
  <DialogConfirm handle={triage.confirmHandle} pending={triage.pending}>
    {(payload) => {
      const groups = payload?.groups ?? [];

      if (groups.length < 2) {
        return null;
      }

      return (
        <ul
          className="max-h-48 min-w-0 overflow-y-auto overscroll-contain rounded-md bg-inset py-1.5"
          key={groups.map((group) => group.id).join("\n")}
        >
          {groups.map((group) => (
            <li
              className="truncate px-3 text-body-md leading-6"
              key={group.id}
              title={group.message ? `${group.type}: ${group.message}` : group.type}
            >
              <Link
                className={cn("font-medium text-default", "hover:text-accent")}
                from="/$organizationSlug"
                params={{ id: group.id }}
                rel="noreferrer"
                target="_blank"
                to="/$organizationSlug/errors/$id"
              >
                {group.type}
              </Link>
              {group.message && <span className="text-muted"> {group.message}</span>}
            </li>
          ))}
        </ul>
      );
    }}
  </DialogConfirm>
);
