import { cn } from "cn";
import type { ReactNode } from "react";

interface MetricsProps {
  children: ReactNode;
}

export const Metrics = ({ children }: MetricsProps) => (
  <div className={cn("my-6 grid gap-3", "sm:grid-cols-2")}>{children}</div>
);
