import { ATTR_SERVICE_VERSION, ATTR_USER_ID } from "@openperf/shared/attributes";

import { type AttributeContextPreview, getContextPreviews } from "@/features/attributes/libs";
import type { ErrorOccurrence, Platform } from "@/libs/api";

interface OccurrenceTag {
  id: OccurrenceTagId;
  label?: string;
  preview?: AttributeContextPreview;
  tone?: "danger" | "warning";
  value: string;
}

type OccurrenceTagId =
  | "browser"
  | "device"
  | "environment"
  | "handled"
  | "level"
  | "os"
  | "release"
  | "runtime"
  | "transaction"
  | "user";

const platformTagIds: Record<Platform, readonly OccurrenceTagId[]> = {
  server: ["environment", "release", "level", "handled", "transaction", "runtime", "user"],
  browser: [
    "environment",
    "release",
    "level",
    "handled",
    "transaction",
    "browser",
    "os",
    "device",
    "user",
  ],
  mobile: ["environment", "release", "level", "handled", "os", "device", "user"],
  unknown: [
    "environment",
    "release",
    "level",
    "handled",
    "transaction",
    "runtime",
    "browser",
    "os",
    "device",
    "user",
  ],
};

const levelTags: Partial<Record<ErrorOccurrence["level"], Pick<OccurrenceTag, "tone" | "value">>> =
  {
    fatal: { tone: "danger", value: "fatal" },
    warn: { tone: "warning", value: "warn" },
  };

export const getOccurrenceTags = (
  occurrence: Pick<
    ErrorOccurrence,
    | "attributes"
    | "environment"
    | "handled"
    | "level"
    | "platform"
    | "resourceAttributes"
    | "transaction"
    | "userId"
  >,
): OccurrenceTag[] => {
  const previews = getContextPreviews({
    attributes: {
      ...(occurrence.userId ? { [ATTR_USER_ID]: occurrence.userId } : {}),
      ...occurrence.resourceAttributes,
      ...occurrence.attributes,
    },
  });
  const level = levelTags[occurrence.level];
  const tags: Record<OccurrenceTagId, null | Omit<OccurrenceTag, "id">> = {
    environment: occurrence.environment
      ? { label: "environment", value: occurrence.environment }
      : null,
    release: {
      label: "release",
      value:
        occurrence.resourceAttributes[ATTR_SERVICE_VERSION] ??
        occurrence.attributes[ATTR_SERVICE_VERSION] ??
        "",
    },
    level: level ? { label: "level", ...level } : null,
    handled:
      occurrence.handled === false ? { label: "handled", tone: "warning", value: "no" } : null,
    transaction: occurrence.transaction
      ? { label: "transaction", value: occurrence.transaction }
      : null,
    runtime: previews.runtime
      ? { label: "runtime", preview: previews.runtime, value: previews.runtime.text }
      : null,
    browser: previews.browser
      ? { label: "browser", preview: previews.browser, value: previews.browser.text }
      : null,
    os: previews.os ? { label: "os", preview: previews.os, value: previews.os.text } : null,
    device: previews.device
      ? { label: "device", preview: previews.device, value: previews.device.text }
      : null,
    user: previews.user ? { preview: previews.user, value: previews.user.text } : null,
  };

  return platformTagIds[occurrence.platform].flatMap((id) => {
    const tag = tags[id];
    return tag && tag.value !== "" ? [{ id, ...tag }] : [];
  });
};
