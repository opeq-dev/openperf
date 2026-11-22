import { Trans } from "@lingui/react/macro";
import { IconArrowUpRight, IconGitCommit } from "@tabler/icons-react";

import { Timestamp } from "@/components/timestamp";
import { CommitAuthor } from "@/features/source-control/components";
import { SHORT_SHA_LENGTH } from "@/features/source-control/constants";
import { getCommitTitle } from "@/features/source-control/libs";
import type { SuspectCommit } from "@/libs/api";
import { cn } from "@/libs/tailwind";

interface ErrorSuspectCommitProps {
  suspect: SuspectCommit;
}

export const ErrorSuspectCommit = ({ suspect }: ErrorSuspectCommitProps) => (
  <div className="flex min-w-0 flex-1 items-center gap-2">
    <IconGitCommit className="size-3.5 shrink-0 text-icon" />
    <span className="shrink-0 text-muted">
      <Trans>Suspect commit</Trans>
    </span>
    <a
      className="shrink-0 font-mono text-body-md leading-control-xs"
      href={suspect.commit.url}
      rel="noreferrer"
      target="_blank"
    >
      {suspect.commit.sha.slice(0, SHORT_SHA_LENGTH)}
    </a>
    <span className="min-w-0 flex-1 truncate" title={suspect.commit.message}>
      {getCommitTitle(suspect.commit.message)}
    </span>
    <span className={cn("hidden shrink-0 items-center gap-1 text-muted", "sm:flex")}>
      <CommitAuthor commit={suspect.commit} />
      {suspect.commit.committedAt && (
        <>
          {" · "}
          <Timestamp date={suspect.commit.committedAt} display="relative" />
        </>
      )}
    </span>
    {suspect.fileUrl && (
      <a
        className={cn(
          "inline-flex shrink-0 items-center gap-1 text-muted transition-colors",
          "hover:text-default",
        )}
        href={suspect.fileUrl}
        rel="noreferrer"
        target="_blank"
      >
        {suspect.path.split("/").at(-1)}:{suspect.line}
        <IconArrowUpRight className="size-3.5" />
      </a>
    )}
  </div>
);
