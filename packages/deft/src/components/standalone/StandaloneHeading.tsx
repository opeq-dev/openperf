import type { ReactNode } from "react";

import { cn } from "../../libs/tailwind";

export interface StandaloneHeadingProps {
  align?: "center" | "start";
  code?: string;
  description?: ReactNode;
  title: ReactNode;
}

export const StandaloneHeading = ({
  align = "start",
  code,
  description,
  title,
}: StandaloneHeadingProps) => (
  <div
    className={cn("flex flex-col gap-1", align === "center" && "items-center text-center")}
    data-slot="standalone-heading"
  >
    {code && (
      <p
        aria-hidden={true}
        className={cn(
          "mb-4 font-semibold text-subtle tabular-nums",
          "text-[44px]/11",
          "tracking-[-0.03em]",
        )}
      >
        {code}
      </p>
    )}
    <h1 className="text-heading-md text-balance text-default">{title}</h1>
    {description && <p className="text-body-md text-pretty text-muted">{description}</p>}
  </div>
);
