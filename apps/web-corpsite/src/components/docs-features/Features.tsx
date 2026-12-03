import type { ReactNode } from "react";

import { LIST_CLASS } from "@/components/docs-list";

interface FeaturesProps {
  children: ReactNode;
}

export const Features = ({ children }: FeaturesProps) => (
  <div className={LIST_CLASS}>{children}</div>
);
