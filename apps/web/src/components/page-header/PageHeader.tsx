import type { ReactNode } from "react";

interface PageHeaderProps {
  actions?: ReactNode;
  children: ReactNode;
}

export const PageHeader = ({ actions, children }: PageHeaderProps) => (
  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
    {children}
    {actions && <div className="ml-auto flex items-center gap-3">{actions}</div>}
  </div>
);
