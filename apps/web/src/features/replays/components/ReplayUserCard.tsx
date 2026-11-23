import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Popover, Property } from "@openperf/deft";
import { IconExternalLink } from "@tabler/icons-react";

import { UserAvatar } from "@/features/attributes/components";
import { getHttpUrl } from "@/features/attributes/libs";
import type { ReplaySummary } from "@/libs/api";

import { getUserLabel } from "../libs";

interface ReplayUserCardProps {
  user: NonNullable<ReplaySummary["user"]>;
}

export const ReplayUserCard = ({ user }: ReplayUserCardProps) => {
  const { t } = useLingui();
  const label = getUserLabel(user);
  const profile = getHttpUrl(user.url);

  return (
    <Popover.Root>
      <Popover.Trigger
        closeDelay={150}
        delay={150}
        openOnHover={true}
        render={
          <Property.Link
            icon={<UserAvatar avatar={user.avatar} email={user.email} name={label} size="xs" />}
          />
        }
      >
        {label}
      </Popover.Trigger>
      <Popover.Content align="start" className="w-72 gap-3" side="bottom">
        <div className="flex min-w-0 items-center gap-2.5">
          <UserAvatar avatar={user.avatar} email={user.email} name={label} size="xl" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <Popover.Title className="truncate">{label}</Popover.Title>
            {user.email && user.email !== label && (
              <span className="truncate text-muted">{user.email}</span>
            )}
            {user.id && user.id !== label && <span className="truncate text-muted">{user.id}</span>}
          </div>
        </div>
        {profile && (
          <Button.Root
            render={
              <a
                aria-label={t`Open profile`}
                href={profile}
                rel="noopener noreferrer"
                target="_blank"
              />
            }
            size="sm"
          >
            <IconExternalLink />
            <Trans>Open profile</Trans>
          </Button.Root>
        )}
      </Popover.Content>
    </Popover.Root>
  );
};
