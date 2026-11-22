import {
  IconArchive,
  IconBellOff,
  IconCircleArrowUp,
  IconCircleCheck,
  IconCircleDot,
  type TablerIcon,
} from "@tabler/icons-react";

import type { ErrorGroupStatus } from "@/libs/api";
import { cn } from "@/libs/tailwind";

export const ERROR_GROUPS_PAGE_SIZE = 50;

export const OCCURRENCE_SERIES_BUCKETS = 80;

export const errorStatusIcons: Record<ErrorGroupStatus, { className: string; icon: TablerIcon }> = {
  regressed: { icon: IconCircleArrowUp, className: cn("text-danger!") },
  unresolved: { icon: IconCircleDot, className: cn("text-warning!") },
  resolved: { icon: IconCircleCheck, className: cn("text-success!") },
  archived: { icon: IconArchive, className: cn("text-icon!") },
  ignored: { icon: IconBellOff, className: cn("text-icon!") },
};
