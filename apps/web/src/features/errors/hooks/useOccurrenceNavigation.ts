import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { useRef, useState } from "react";

import { errorFindOccurrenceOptions, traceFindOneOptions } from "@/libs/api";

const route = getRouteApi("/$organizationSlug/_app/errors/$id");

interface UseOccurrenceNavigationParams {
  errorId: string;
  eventId: string | undefined;
  from: string;
  to: string;
}

export const useOccurrenceNavigation = (params: UseOccurrenceNavigationParams) => {
  const navigate = route.useNavigate();
  const queryClient = useQueryClient();
  const latest = useRef(0);
  const [isSelecting, setIsSelecting] = useState(false);
  const [pendingAt, setPendingAt] = useState<string>();
  const query = useQuery({
    ...errorFindOccurrenceOptions({
      path: { id: params.errorId },
      query: { from: params.from, to: params.to, eventId: params.eventId },
    }),
    placeholderData: keepPreviousData,
  });

  const prefetch = async (eventId: string | undefined) => {
    const next = await queryClient.query(
      errorFindOccurrenceOptions({
        path: { id: params.errorId },
        query: { from: params.from, to: params.to, eventId },
      }),
    );

    if (next.occurrence?.traceId) {
      await queryClient.query(
        traceFindOneOptions({
          path: { traceId: next.occurrence.traceId },
          query: { projectIds: [next.occurrence.projectId] },
        }),
      );
    }
  };

  const open = async (request: number, eventId: string | undefined) => {
    await prefetch(eventId).catch(() => undefined);

    if (request === latest.current) {
      await navigate({
        search: (prev) => ({ ...prev, occurrence: eventId }),
        replace: true,
        resetScroll: false,
      });
    }
  };

  const select = async (eventId: string | undefined) => {
    latest.current += 1;
    const request = latest.current;
    setIsSelecting(true);
    setPendingAt(undefined);
    await open(request, eventId);

    if (request === latest.current) {
      setIsSelecting(false);
    }
  };

  const selectBucket = async (bucket: { from: string; to: string }) => {
    latest.current += 1;
    const request = latest.current;
    setIsSelecting(true);
    setPendingAt(bucket.from);

    const found = await queryClient
      .query(
        errorFindOccurrenceOptions({
          path: { id: params.errorId },
          query: { from: params.from, to: params.to, bucketFrom: bucket.from, bucketTo: bucket.to },
        }),
      )
      .catch(() => null);

    if (found?.occurrence && request === latest.current) {
      queryClient.setQueryData(
        errorFindOccurrenceOptions({
          path: { id: params.errorId },
          query: { from: params.from, to: params.to, eventId: found.occurrence.id },
        }).queryKey,
        found,
      );
      await open(request, found.occurrence.id);
    }

    if (request === latest.current) {
      setIsSelecting(false);
      setPendingAt(undefined);
    }
  };

  return { isPending: isSelecting || query.isFetching, pendingAt, query, select, selectBucket };
};
