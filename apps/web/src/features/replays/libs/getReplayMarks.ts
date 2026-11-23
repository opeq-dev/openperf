import { REPLAY_EVENT_TAGS } from "@openperf/shared/replays";

import { toBreadcrumbRequest } from "@/features/errors/libs";

import { getPagePath } from "./getPagePath";
import { readEventField } from "./readEventField";
import type { ReplayMark, ReplayMarkKind, ReplayRecord } from "./types";

const EVENT_TYPE_META = 4;

const EVENT_TYPE_CUSTOM = 5;

const BREADCRUMB_KINDS: Record<string, ReplayMarkKind> = {
  console: "console",
  navigation: "navigation",
  "ui.click": "click",
};

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null;
};

const readText = (source: unknown, key: string): string => {
  const value = isRecord(source) ? source[key] : undefined;

  return typeof value === "string" ? value : "";
};

const toBreadcrumbMark = (payload: unknown): Omit<ReplayMark, "id" | "offsetMs"> => {
  const category = readText(payload, "category");
  const data = isRecord(payload) && isRecord(payload.data) ? payload.data : {};
  const kind = BREADCRUMB_KINDS[category] ?? "breadcrumb";
  const level = readText(payload, "level") || "info";
  const request = toBreadcrumbRequest({ category, data });

  if (request) {
    return { kind: "request", label: `${request.method} ${request.path}`, level, request };
  }

  return {
    kind,
    level,
    label: kind === "navigation" ? readText(data, "to") : readText(payload, "message") || category,
  };
};

const toMark = (
  event: ReplayRecord,
  isEntry: boolean,
): null | Omit<ReplayMark, "id" | "offsetMs"> => {
  const href = readEventField(event, "href");

  if (event.type === EVENT_TYPE_META && isEntry && typeof href === "string") {
    return { kind: "navigation", label: getPagePath(href), level: "info" };
  }

  if (event.type !== EVENT_TYPE_CUSTOM) {
    return null;
  }

  const payload = readEventField(event, "payload");
  const tag = readEventField(event, "tag");

  if (tag === REPLAY_EVENT_TAGS.error) {
    return {
      kind: "error",
      label: `${readText(payload, "type")}: ${readText(payload, "message")}`,
      level: "error",
    };
  }

  return tag === REPLAY_EVENT_TAGS.breadcrumb ? toBreadcrumbMark(payload) : null;
};

export const getReplayMarks = (events: readonly ReplayRecord[]): ReplayMark[] => {
  const startMs = events[0]?.timestamp ?? 0;
  const entry = events.findIndex((event) => event.type === EVENT_TYPE_META);

  return events.flatMap((event, index) => {
    const mark = toMark(event, index === entry);
    return mark ? [{ ...mark, id: index, offsetMs: event.timestamp - startMs }] : [];
  });
};
