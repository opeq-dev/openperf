import { type ErrorGroupDetail } from "@/libs/api";
import type { PageQueryBuilder } from "@/libs/page-query";

import { useOccurrenceNavigation } from "../../hooks";
import { Attributes } from "./Attributes";
import { Breadcrumbs } from "./Breadcrumbs";
import { Navigator } from "./Navigator";
import { Occurrences } from "./Occurrences";
import { RelatedLogs } from "./RelatedLogs";
import { RelatedReplay } from "./RelatedReplay";
import { RelatedTrace } from "./RelatedTrace";
import { StackTrace } from "./StackTrace";

interface ErrorOccurrenceProps {
  error: Pick<ErrorGroupDetail, "id" | "projectId">;
  eventId: string | undefined;
  time: PageQueryBuilder["time"];
}

export const ErrorOccurrence = ({ error, eventId, time }: ErrorOccurrenceProps) => {
  const navigation = useOccurrenceNavigation({
    errorId: error.id,
    eventId,
    from: time.from,
    to: time.to,
  });

  return (
    <>
      <div className="space-y-3">
        <Occurrences
          error={error}
          navigation={navigation.query.data}
          onSelectBucket={(bucket) => void navigation.selectBucket(bucket)}
          pendingAt={navigation.pendingAt}
          time={time}
        />
        <Navigator
          eventId={eventId}
          navigation={navigation.query.data}
          onSelect={(occurrenceId) => void navigation.select(occurrenceId)}
          pending={navigation.isPending}
        />
      </div>

      {navigation.query.data?.occurrence && (
        <>
          <StackTrace error={error} occurrence={navigation.query.data.occurrence} />
          <RelatedReplay occurrence={navigation.query.data.occurrence} />
          <Breadcrumbs occurrence={navigation.query.data.occurrence} />
          <RelatedTrace occurrence={navigation.query.data.occurrence} />
          <RelatedLogs occurrence={navigation.query.data.occurrence} />
          <Attributes occurrence={navigation.query.data.occurrence} />
        </>
      )}
    </>
  );
};
