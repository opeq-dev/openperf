import { Progress } from "@base-ui/react/progress";
import { useLingui } from "@lingui/react/macro";

import { cn } from "../../libs/tailwind";

export interface StepProgressProps extends Omit<
  Progress.Root.Props,
  "children" | "max" | "min" | "value"
> {
  count: number;
  current: number;
}

export const StepProgress = ({ className, count, current, ...props }: StepProgressProps) => {
  const { t } = useLingui();

  return (
    <Progress.Root
      aria-label={t`Step ${current} of ${count}`}
      getAriaValueText={() => t`Step ${current} of ${count}`}
      max={count}
      min={0}
      value={current}
      {...props}
      className={cn("flex w-full gap-1", className)}
      data-slot="step-progress"
    >
      {Array.from({ length: count }, (_, index) => (
        <div className="h-0.75 flex-1 overflow-hidden rounded-full bg-control-pressed" key={index}>
          <div
            className={cn("h-full rounded-full bg-accent", index < current ? "w-full" : "w-0")}
            data-slot="step-progress-fill"
          />
        </div>
      ))}
    </Progress.Root>
  );
};
