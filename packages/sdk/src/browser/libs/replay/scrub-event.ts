import { filterUrl } from "@openperf/shared/url-filter";

import { EVENT_TYPE_META } from "./constants";
import { readEventField } from "./read-event-field";
import type { ReplayEvent } from "./types";

export const scrubEvent = (event: ReplayEvent): ReplayEvent => {
  const href = event.type === EVENT_TYPE_META ? readEventField(event, "href") : undefined;

  return typeof href === "string" && typeof event.data === "object"
    ? {
        ...event,
        data: { ...event.data, href: filterUrl({ filteredQueryParams: null, url: href }) },
      }
    : event;
};
