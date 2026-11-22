import { Sidebar, Skeleton } from "@openperf/deft";

import { cn } from "@/libs/tailwind";

export const PerformancePagePending = () => (
  <div className={cn("flex flex-1 flex-col gap-4 px-gutter py-5", "max-md:px-inset")}>
    <div className="flex items-center gap-2">
      <Sidebar.Trigger />
      <Skeleton.Root className="h-control-lg w-full max-w-md" />
    </div>
    <Skeleton.Root className="h-40" />
    <Skeleton.Root className="h-64" />
  </div>
);
