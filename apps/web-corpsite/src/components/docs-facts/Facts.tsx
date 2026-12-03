import { cn } from "cn";
import type { ReactNode } from "react";

interface FactsProps {
  children: ReactNode;
}

export const Facts = ({ children }: FactsProps) => (
  <div
    className={cn(
      "my-6 grid grid-cols-2 overflow-hidden rounded-xl border",
      "sm:grid-cols-[repeat(auto-fit,minmax(8rem,1fr))]",
      "[&>*]:-mt-px",
      "[&>*]:-ml-px",
      "[&>*]:border-t",
      "[&>*]:border-l",
    )}
  >
    {children}
  </div>
);
