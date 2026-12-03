import type { ReactNode } from "react";

import { LIST_CLASS } from "@/components/docs-list";

interface EnvVarsProps {
  children: ReactNode;
}

export const EnvVars = ({ children }: EnvVarsProps) => <div className={LIST_CLASS}>{children}</div>;
