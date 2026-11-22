import type { Span } from "../../models";
import type { IEvent } from "../../wire";
import { getAttributes, readList, readText } from "../values";
import { buildAttributeMap } from "./build-attribute-map";
import { readIso } from "./read-iso";

interface ReadSpanEventsParams {
  events: IEvent[] | undefined;
  now: bigint;
  startTime: string;
}

export const readSpanEvents = ({ events, now, startTime }: ReadSpanEventsParams) => {
  const read = readList(events).map((event) => ({
    name: readText(event.name),
    timestamp: readIso(event.timeUnixNano, now) ?? startTime,
    values: getAttributes(event.attributes),
  }));

  return {
    events: read.map(({ name, timestamp, values }): Span["events"][number] => ({
      name,
      timestamp,
      attributes: buildAttributeMap(values),
    })),
    exceptions: read
      .filter((event) => event.name.toLowerCase() === "exception")
      .map(({ timestamp, values }) => ({ timestamp, values })),
  };
};
