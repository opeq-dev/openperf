import type { ReactNode } from "react";

interface EnvVarsProps {
  children: ReactNode;
}

export const EnvVars = ({ children }: EnvVarsProps) => (
  <div className="my-6 divide-y overflow-hidden rounded-xl border">{children}</div>
);
