import { Trans } from "@lingui/react/macro";
import { Avatar, type AvatarRootProps } from "@openperf/deft";
import { IconUser } from "@tabler/icons-react";

import { UserAvatar } from "@/features/attributes/components";
import type { ReplaySummary } from "@/libs/api";

import { getUserLabel } from "../libs";

interface ReplayUserProps extends Pick<AvatarRootProps, "size"> {
  user: ReplaySummary["user"];
}

export const ReplayUser = ({ size = "sm", user }: ReplayUserProps) => {
  return user ? (
    <>
      <UserAvatar avatar={user.avatar} email={user.email} name={getUserLabel(user)} size={size} />
      <span className="truncate">{getUserLabel(user)}</span>
    </>
  ) : (
    <>
      <Avatar.Root aria-hidden={true} size={size} tone="neutral">
        <IconUser />
      </Avatar.Root>
      <span className="truncate font-normal text-muted">
        <Trans>Anonymous</Trans>
      </span>
    </>
  );
};
