import { Sparkline } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function SparklineBasic() {
  return (
    <Preview>
      <span>12</span>
      <Sparkline.Root values={[2, 4, 3, 6, 5, 8, 12]} />
    </Preview>
  );
}
