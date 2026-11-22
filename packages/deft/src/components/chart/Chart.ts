import { ChartArea } from "./ChartArea";
import { ChartColumns } from "./ChartColumns";
import { ChartLegend } from "./ChartLegend";
import { ChartLine } from "./ChartLine";
import { ChartMarker } from "./ChartMarker";
import { ChartRange } from "./ChartRange";
import { ChartRoot } from "./ChartRoot";
import { ChartSkeleton } from "./ChartSkeleton";
import { ChartStackedArea } from "./ChartStackedArea";
import { ChartThreshold } from "./ChartThreshold";
import { ChartTooltip } from "./ChartTooltip";

export const Chart = {
  Area: ChartArea,
  Columns: ChartColumns,
  Legend: ChartLegend,
  Line: ChartLine,
  Marker: ChartMarker,
  Range: ChartRange,
  Root: ChartRoot,
  Skeleton: ChartSkeleton,
  StackedArea: ChartStackedArea,
  Threshold: ChartThreshold,
  Tooltip: ChartTooltip,
} as const;
