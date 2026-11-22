import type { QueryClient } from "@tanstack/react-query";

import { errorFindOccurrenceOptions, traceFindOneOptions } from "@/libs/api";

interface PreloadErrorOccurrenceParams {
  errorId: string;
  eventId: string | undefined;
  from: string;
  queryClient: QueryClient;
  to: string;
}

export const preloadErrorOccurrence = async (params: PreloadErrorOccurrenceParams) => {
  const navigation = await params.queryClient
    .query(
      errorFindOccurrenceOptions({
        path: { id: params.errorId },
        query: { from: params.from, to: params.to, eventId: params.eventId },
      }),
    )
    .catch(() => null);

  if (navigation?.occurrence?.traceId) {
    await params.queryClient
      .query(
        traceFindOneOptions({
          path: { traceId: navigation.occurrence.traceId },
          query: { projectIds: [navigation.occurrence.projectId] },
        }),
      )
      .catch(() => undefined);
  }
};
