import { Plural, Trans, useLingui } from "@lingui/react/macro";
import { Empty, Skeleton, Spinner } from "@openperf/deft";

import { Timestamp } from "@/components/timestamp";
import type { ErrorOccurrenceNavigation } from "@/libs/api";
import { formatNumber } from "@/libs/format";
import { cn } from "@/libs/tailwind";

import { NavigatorButtons } from "./NavigatorButtons";
import { OccurrenceTags } from "./Tags";

interface NavigatorProps {
  eventId: string | undefined;
  navigation: ErrorOccurrenceNavigation | undefined;
  onSelect: (occurrenceId: string | undefined) => void;
  pending: boolean;
}

export const Navigator = ({ eventId, navigation, onSelect, pending }: NavigatorProps) => {
  const { i18n } = useLingui();
  const occurrence = navigation?.occurrence;
  const fade = cn("transition-opacity duration-150", pending && "opacity-60");

  if (navigation && !occurrence && !eventId) {
    return (
      <Empty.Root className="py-10">
        <Empty.Title>
          <Trans>No occurrences in this range</Trans>
        </Empty.Title>
        <Empty.Description>
          <Trans>Choose a wider time range.</Trans>
        </Empty.Description>
      </Empty.Root>
    );
  }

  return (
    <div aria-busy={pending || !navigation} className="flex min-w-0 flex-col gap-1.5">
      <div className="flex h-control-lg min-w-0 items-center gap-3">
        {!navigation && <Skeleton.Root className="h-3.5 w-32" />}

        {navigation && !occurrence && (
          <span className="min-w-0 truncate text-muted">
            <Trans>This occurrence is no longer stored.</Trans>
          </span>
        )}

        {occurrence && (
          <Timestamp
            className={cn("min-w-0 truncate font-semibold tabular-nums", fade)}
            date={occurrence.timestamp}
            display="medium"
          />
        )}

        <div className="ml-auto flex shrink-0 items-center gap-0.5">
          <span aria-hidden={true} className="flex size-5.5 items-center justify-center">
            {pending && <Spinner.Root className="size-3.5 text-muted" />}
          </span>
          {navigation ? (
            occurrence && (
              <span className={cn("pr-1.5 whitespace-nowrap text-muted tabular-nums", fade)}>
                <Trans>
                  {formatNumber(navigation.position, i18n)} of{" "}
                  <Plural one="# event" other="# events" value={navigation.total} />
                </Trans>
              </span>
            )
          ) : (
            <Skeleton.Root className="mr-1.5 h-3.5 w-20" />
          )}
          <NavigatorButtons eventId={eventId} navigation={navigation} onSelect={onSelect} />
        </div>
      </div>

      {!navigation && (
        <div className="flex gap-1.5">
          <Skeleton.Root className="h-control-xs w-36" />
          <Skeleton.Root className="h-control-xs w-28" />
          <Skeleton.Root className="h-control-xs w-40" />
        </div>
      )}

      {occurrence && <OccurrenceTags className={fade} occurrence={occurrence} />}
    </div>
  );
};
