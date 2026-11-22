import { Avatar } from "@openperf/deft";

import { EmptyValue } from "@/components/empty-value";
import type { CodeCommit } from "@/libs/api";

interface CommitAuthorProps {
  commit: CodeCommit;
}

export const CommitAuthor = ({ commit }: CommitAuthorProps) => {
  const name = commit.authorLogin ?? commit.authorName;

  if (!name) {
    return <EmptyValue />;
  }

  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <Avatar.Root alt="" size="sm" src={commit.authorAvatarUrl ?? undefined}>
        {name.slice(0, 1).toUpperCase()}
      </Avatar.Root>
      <span className="truncate">{name}</span>
    </span>
  );
};
