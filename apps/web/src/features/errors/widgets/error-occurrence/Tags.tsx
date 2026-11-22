import { Tag } from "@openperf/deft";

import { AttributeGroupPreview } from "@/features/attributes/components";
import type { ErrorOccurrence } from "@/libs/api";
import { cn } from "@/libs/tailwind";

import { getOccurrenceTags } from "../../libs";

interface OccurrenceTagsProps {
  className?: string;
  occurrence: ErrorOccurrence;
}

export const OccurrenceTags = ({ className, occurrence }: OccurrenceTagsProps) => (
  <div className={cn("flex min-w-0 flex-wrap gap-1.5", className)}>
    {getOccurrenceTags(occurrence).map((tag) => (
      <Tag.Root key={tag.id} label={tag.label}>
        {tag.preview ? (
          <AttributeGroupPreview preview={tag.preview} />
        ) : (
          <span
            className={cn(
              "truncate",
              tag.tone === "danger" && "text-danger",
              tag.tone === "warning" && "text-warning",
            )}
          >
            {tag.value}
          </span>
        )}
      </Tag.Root>
    ))}
  </div>
);
