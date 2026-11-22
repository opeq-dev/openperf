import { Meter } from "@openperf/deft";

interface ShareCellProps {
  max: number;
  value: number;
}

export const ShareCell = ({ max, value }: ShareCellProps) => (
  <Meter.Root className="w-full" max={max} value={value} />
);
