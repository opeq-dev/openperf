import type { ReactNode } from "react";

import { LIST_CLASS } from "@/components/docs-list";

interface StatesProps {
  children: ReactNode;
}

export const States = ({ children }: StatesProps) => <div className={LIST_CLASS}>{children}</div>;
