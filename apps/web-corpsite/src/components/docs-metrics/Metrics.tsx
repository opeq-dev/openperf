import type { ReactNode } from "react";

import { LIST_CLASS } from "@/components/docs-list";

interface MetricsProps {
  children: ReactNode;
}

export const Metrics = ({ children }: MetricsProps) => <div className={LIST_CLASS}>{children}</div>;
