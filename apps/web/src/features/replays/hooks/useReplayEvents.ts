import { useQuery, useQueryClient } from "@tanstack/react-query";

import { replayFindOneOptions } from "@/libs/api";

import {
  buildSegmentBatches,
  fetchReplayEvents,
  getInactivePeriods,
  getReplayMarks,
} from "../libs";

export const useReplayEvents = (sessionId: string) => {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: ["replay-events", sessionId],
    queryFn: async ({ signal }) => {
      const { segments } = await queryClient.query({
        ...replayFindOneOptions({ path: { sessionId } }),
        staleTime: "static",
      });
      const batches = await Promise.all(
        buildSegmentBatches(segments).map((range) => {
          return fetchReplayEvents({ range, sessionId, signal });
        }),
      );
      const events = batches.flat();

      return { events, inactive: getInactivePeriods(events), marks: getReplayMarks(events) };
    },
    staleTime: Infinity,
  });
};
