import { Skeleton } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function SkeletonBasic() {
  return (
    <Preview stack={true}>
      <Skeleton.Root className="h-4" />
      <Skeleton.Root className="h-4 w-2/3" />
    </Preview>
  );
}
