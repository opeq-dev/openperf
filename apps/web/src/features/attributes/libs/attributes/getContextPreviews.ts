import { getContexts } from "./getContexts";
import type { AttributeContextPreview, AttributePreviewKind, AttributeSource } from "./types";

export const getContextPreviews = (
  source: AttributeSource,
): Partial<Record<AttributePreviewKind, AttributeContextPreview>> =>
  Object.fromEntries(
    getContexts(source)
      .filter((context) => context.preview.kind && context.preview.text)
      .map((context) => [context.preview.kind, context.preview]),
  );
