import {
  ATTR_BROWSER_LANGUAGE,
  ATTR_BROWSER_MOBILE,
  ATTR_CLIENT_ADDRESS,
  ATTR_DEVICE_MANUFACTURER,
  ATTR_DEVICE_MODEL_IDENTIFIER,
  ATTR_DEVICE_MODEL_NAME,
  ATTR_OS_NAME,
  ATTR_OS_VERSION,
  ATTR_URL_FULL,
  ATTR_URL_PATH,
  ATTR_USER_AGENT_ORIGINAL,
  ATTR_USER_EMAIL,
  ATTR_USER_ID,
  ATTR_USER_NAME,
  OPENPERF_ATTR,
} from "@openperf/shared/attributes";

import { joinValues } from "./joinValues";
import { pickValue } from "./pickValue";
import type {
  AttributeContext,
  AttributeContextItemOptions,
  AttributeContextPreview,
  AttributeGetter,
  AttributePreviewKind,
  AttributeSource,
  ContextItemInput,
} from "./types";

const getDevicePreview = (manufacturer: string | undefined, family: null | string) => ({
  text:
    manufacturer && family?.startsWith(manufacturer) ? family : joinValues([manufacturer, family]),
  kind: "device" as const,
  brand: manufacturer,
  family: family ?? undefined,
});

interface BuildContextParams {
  id: string;
  items: ContextItemInput[];
  preview?: { text?: null | string } & Partial<Omit<AttributeContextPreview, "text">>;
  title: string;
}

const buildContext = ({
  id,
  title,
  items: inputs,
  preview = {},
}: BuildContextParams): AttributeContext => {
  const items = inputs
    .filter((item): item is [string, string, string, AttributeContextItemOptions?] =>
      Boolean(item[2]),
    )
    .map(([itemId, label, value, options]) => ({
      id: itemId,
      label,
      value,
      copy: options?.copy,
      traceLink: options?.traceLink,
    }));

  return {
    id,
    title,
    items,
    preview: {
      ...preview,
      text: pickValue([preview.text, items.map((item) => item.value).join(", ")]) ?? "",
    },
  };
};

const buildBrandPreview = (
  kind: AttributePreviewKind,
  [name, version]: (string | undefined)[],
) => ({
  text: joinValues([name, version]),
  kind,
  brand: name,
});

const buildTraceContext = (source: AttributeSource, get: AttributeGetter) =>
  buildContext({
    id: "trace",
    title: "trace",
    items: [
      ["trace-id", "trace id", source.traceId, { copy: true, traceLink: true }],
      ["span-id", "span id", source.spanId, { copy: true }],
      ["parent-span-id", "parent span id", get(OPENPERF_ATTR.traceParentSpanId)],
      ["status", "status", get(OPENPERF_ATTR.traceStatus)],
    ],
    preview: {
      text: joinValues([source.traceId?.slice(0, 8), get(OPENPERF_ATTR.traceStatus)], " · "),
    },
  });

export const getContexts = (source: AttributeSource): AttributeContext[] => {
  const get = (key: string) => pickValue([source.attributes[key]]) ?? undefined;
  const family = pickValue([get(ATTR_DEVICE_MODEL_NAME), get(ATTR_DEVICE_MODEL_IDENTIFIER)]);
  const model = get(ATTR_DEVICE_MODEL_IDENTIFIER);
  const manufacturer = get(ATTR_DEVICE_MANUFACTURER);
  const email = get(ATTR_USER_EMAIL)?.toLowerCase();
  const locale = get(OPENPERF_ATTR.cultureLocale);
  const timezone = get(OPENPERF_ATTR.cultureTimezone);

  return [
    buildContext({
      id: "user",
      title: "user",
      items: [
        ["id", "id", get(ATTR_USER_ID)],
        ["email", "email", email],
        ["username", "username", get(ATTR_USER_NAME)],
        ["ip-address", "ip address", get(ATTR_CLIENT_ADDRESS), { copy: true }],
        ["profile", "profile", get(OPENPERF_ATTR.userUrl), { copy: true }],
      ],
      preview: {
        text: pickValue([get(ATTR_USER_NAME), email, get(ATTR_USER_ID)]),
        kind: "user",
        avatar: get(OPENPERF_ATTR.userAvatar),
        email,
      },
    }),
    buildContext({
      id: "browser",
      title: "browser",
      items: [
        ["name", "name", get(OPENPERF_ATTR.browserName)],
        ["version", "version", get(OPENPERF_ATTR.browserVersion)],
        ["language", "language", get(ATTR_BROWSER_LANGUAGE)],
        ["mobile", "mobile", get(ATTR_BROWSER_MOBILE)],
        ["user-agent", "user agent", get(ATTR_USER_AGENT_ORIGINAL), { copy: true }],
      ],
      preview: buildBrandPreview("browser", [
        get(OPENPERF_ATTR.browserName),
        get(OPENPERF_ATTR.browserVersion),
      ]),
    }),
    buildContext({
      id: "operating system",
      title: "operating system",
      items: [
        ["name", "name", get(ATTR_OS_NAME)],
        ["version", "version", get(ATTR_OS_VERSION)],
      ],
      preview: buildBrandPreview("os", [get(ATTR_OS_NAME), get(ATTR_OS_VERSION)]),
    }),
    buildContext({
      id: "device",
      title: "device",
      items: [
        ["brand", "brand", manufacturer],
        ["family", "family", family],
        ["model", "model", model === family ? null : model],
      ],
      preview: getDevicePreview(manufacturer, family),
    }),
    buildContext({
      id: "culture",
      title: "culture",
      items: [
        ["locale", "locale", locale],
        ["timezone", "timezone", timezone],
        ["calendar", "calendar", get(OPENPERF_ATTR.cultureCalendar)],
      ],
      preview: { text: joinValues([locale, timezone], " · ") },
    }),
    buildContext({
      id: "runtime",
      title: "runtime",
      items: [
        ["name", "name", get(OPENPERF_ATTR.runtimeName)],
        ["version", "version", get(OPENPERF_ATTR.runtimeVersion)],
      ],
      preview: buildBrandPreview("runtime", [
        get(OPENPERF_ATTR.runtimeName),
        get(OPENPERF_ATTR.runtimeVersion),
      ]),
    }),
    buildContext({
      id: "page",
      title: "page",
      items: [
        ["url", "url", get(ATTR_URL_FULL), { copy: true }],
        ["path", "path", get(ATTR_URL_PATH)],
        ["transaction", "transaction", get(OPENPERF_ATTR.transaction)],
      ],
      preview: { text: pickValue([get(ATTR_URL_PATH), get(ATTR_URL_FULL)]) },
    }),
    buildTraceContext(source, get),
  ].filter((context) => context.items.length > 0);
};
