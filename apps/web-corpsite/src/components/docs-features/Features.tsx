import { cn } from "cn";
import type { ReactNode } from "react";

interface FeaturesProps {
  children: ReactNode;
}

export const Features = ({ children }: FeaturesProps) => (
  <div className={cn("my-6 grid items-start gap-3", "sm:grid-cols-2")}>{children}</div>
);
