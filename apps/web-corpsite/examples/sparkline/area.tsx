import { Sparkline } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function SparklineArea() {
  return (
    <Preview stack={true}>
      <div className="h-16">
        <Sparkline.Root
          area={true}
          size="cover"
          tone="warning"
          values={[40, 36, 48, 44, 32, 40, 52, 48, 60, 80, 100, 120]}
        />
      </div>
    </Preview>
  );
}
