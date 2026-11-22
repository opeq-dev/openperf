import { useLingui } from "@lingui/react/macro";
import type { ReactNode } from "react";

import { cn } from "@/libs/tailwind";

interface OverviewMetricsProps {
  children: ReactNode;
  hero: ReactNode;
}

export const OverviewMetrics = ({ children, hero }: OverviewMetricsProps) => {
  const { t } = useLingui();

  return (
    <section
      aria-label={t`Key metrics`}
      className={cn("grid gap-3", "md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]")}
    >
      {hero}
      <div className={cn("flex flex-col gap-3", "*:flex-[1_0_auto]")}>{children}</div>
    </section>
  );
};
