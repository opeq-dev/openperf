import { z } from "zod";

import { type Breadcrumb, breadcrumb } from "../../models";
import { buildAttributeMap } from "./build-attribute-map";
import { BREADCRUMB_LIMIT, BREADCRUMB_MESSAGE_MAX_LENGTH } from "./constants";

const breadcrumbInput = breadcrumb.extend({
  category: breadcrumb.shape.category.min(1),
  message: z.string().optional(),
  level: breadcrumb.shape.level.default("info"),
  data: z.record(z.string(), z.unknown()).default({}),
});

export const readBreadcrumbs = (value: unknown): Breadcrumb[] =>
  (Array.isArray(value) ? value.slice(-BREADCRUMB_LIMIT) : [])
    .flatMap((item) => {
      const parsed = breadcrumbInput.safeParse(item);
      return parsed.success ? [parsed.data] : [];
    })
    .map((item) => ({
      timestamp: item.timestamp,
      category: item.category,
      message: item.message?.slice(0, BREADCRUMB_MESSAGE_MAX_LENGTH) ?? null,
      level: item.level,
      data: buildAttributeMap(item.data),
    }));
